import { Readable } from 'node:stream';
import {
  CreateBucketCommand,
  DeleteObjectCommand,
  HeadBucketCommand,
  HeadObjectCommand,
  PutBucketPolicyCommand,
  PutObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

type S3ClientLike = {
  send: (command: unknown) => Promise<unknown>;
};
type S3ClientConstructor = { new (config: unknown): S3ClientLike };

export interface StorageConfig {
  endpoint?: string;
  endPoint?: string;
  port?: number;
  useSSL?: boolean;
  region?: string;
  forcePathStyle?: boolean;
  accessKey: string;
  secretKey: string;
  bucket: string;
}

export interface StorageObject {
  key: string;
  size: number;
}

export interface StorageListResult {
  objects: StorageObject[];
  cursor?: string;
}

/** S3 client for host SeaweedFS (or any path-style S3). Never MinIO. */
export class StorageService {
  private _client: S3ClientLike;
  private bucket: string;
  private bucketVerified = false;

  constructor(config: StorageConfig) {
    const endpoint = config.endpoint || config.endPoint;
    const port = typeof config.port === 'number' ? config.port : undefined;
    const protocol = config.useSSL ? 'https' : 'http';
    const bucketEndpoint = port ? `${protocol}://${endpoint}:${port}` : `${protocol}://${endpoint}`;

    const ClientCtor = S3Client as S3ClientConstructor;
    this._client = new ClientCtor({
      region: config.region || 'us-east-1',
      forcePathStyle: config.forcePathStyle ?? true,
      endpoint: bucketEndpoint,
      credentials: {
        accessKeyId: config.accessKey,
        secretAccessKey: config.secretKey,
      },
    });
    this.bucket = config.bucket;
  }

  public get client(): S3ClientLike {
    return this._client;
  }

  private async ensureBucket(): Promise<void> {
    if (this.bucketVerified) return;
    const exists = await this.bucketExists();
    if (!exists) {
      await this.makeBucket();
    }
    this.bucketVerified = true;
  }

  public async bucketExists(): Promise<boolean> {
    try {
      await this.client.send(new HeadBucketCommand({ Bucket: this.bucket }));
      return true;
    } catch (error) {
      const anyError = error as { name?: string; $metadata?: { httpStatusCode?: number } };
      if (anyError.name === 'NotFound' || anyError.name === 'NoSuchBucket') {
        return false;
      }
      if (anyError.$metadata?.httpStatusCode === 404) return false;
      throw error;
    }
  }

  public async makeBucket(): Promise<void> {
    await this.client.send(new CreateBucketCommand({ Bucket: this.bucket }));
  }

  public async setBucketPolicy(policy: string): Promise<void> {
    await this.client.send(
      new PutBucketPolicyCommand({
        Bucket: this.bucket,
        Policy: policy,
      }),
    );
  }

  public async upload(
    filename: string,
    buffer: Buffer,
    metaData?: Record<string, string>,
  ): Promise<void> {
    await this.ensureBucket();

    const normalizedMetadata = normalizeMetadata(metaData);
    const contentType = normalizedMetadata['content-type'];
    delete normalizedMetadata['content-type'];

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: filename,
        Body: buffer,
        Metadata: normalizedMetadata,
        ContentType: contentType,
      }),
    );
  }

  public async download(filename: string): Promise<NodeJS.ReadableStream> {
    const result = (await this.client.send(
      new GetObjectCommand({
        Bucket: this.bucket,
        Key: filename,
      }),
    )) as { Body?: NodeJS.ReadableStream | Readable | ReadableStream | null };

    const body = result.Body as NodeJS.ReadableStream | Readable | undefined | null;
    if (!body) throw new Error(`No body returned for object ${filename}`);
    if (isReadable(body)) return body;
    return Readable.from(body as AsyncIterable<Uint8Array>);
  }

  public async getPresignedUrl(filename: string, expiry: number = 15 * 60): Promise<string> {
    const typedGetPresignedUrl = getSignedUrl as unknown as (
      client: S3ClientLike,
      command: unknown,
      options: { expiresIn: number },
    ) => Promise<string>;
    return typedGetPresignedUrl(
      this.client,
      new GetObjectCommand({ Bucket: this.bucket, Key: filename }),
      { expiresIn: Math.max(1, Math.min(expiry, 15 * 60)) },
    );
  }

  public async listObjects(
    prefix: string,
    options: { limit?: number; cursor?: string } = {},
  ): Promise<StorageListResult> {
    const result = (await this.client.send(
      new ListObjectsV2Command({
        Bucket: this.bucket,
        Prefix: prefix,
        MaxKeys: options.limit,
        ContinuationToken: options.cursor,
      }),
    )) as {
      Contents?: Array<{ Key?: string; Size?: number }>;
      NextContinuationToken?: string;
    };

    const objects = (result.Contents ?? [])
      .filter((object): object is { Key: string; Size?: number } => typeof object.Key === 'string')
      .map((object) => ({ key: object.Key, size: object.Size ?? 0 }));

    return {
      objects,
      ...(result.NextContinuationToken ? { cursor: result.NextContinuationToken } : {}),
    };
  }

  public async statObject(filename: string): Promise<{ metaData?: Record<string, string> }> {
    const result = (await this.client.send(
      new HeadObjectCommand({
        Bucket: this.bucket,
        Key: filename,
      }),
    )) as {
      Metadata?: Record<string, unknown>;
      ContentType?: string;
    };

    const metaData: Record<string, string> = {};
    if (result.Metadata) {
      for (const [key, value] of Object.entries(result.Metadata)) {
        if (typeof value === 'string') {
          metaData[key.toLowerCase()] = value;
        }
      }
    }
    if (result.ContentType) {
      metaData['content-type'] = result.ContentType;
    }

    return { metaData };
  }

  public async removeObject(filename: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: filename,
      }),
    );
  }
}

function normalizeMetadata(metaData?: Record<string, string>): Record<string, string> {
  if (!metaData) return {};
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(metaData)) {
    out[key.toLowerCase()] = value;
  }
  return out;
}

function isReadable(stream: unknown): stream is NodeJS.ReadableStream {
  return typeof stream === 'object' && stream !== null && (stream as { pipe?: unknown }).pipe !== undefined;
}

export function storageConfigFromEnv(
  env: Record<string, string | undefined> = process.env as Record<string, string | undefined>,
): StorageConfig {
  const rawEndpoint = env.S3_ENDPOINT || 'http://127.0.0.1:18333';
  let endpoint = rawEndpoint;
  let useSSL = rawEndpoint.startsWith('https://');
  let port: number | undefined;
  try {
    const u = new URL(rawEndpoint.includes('://') ? rawEndpoint : `http://${rawEndpoint}`);
    endpoint = u.hostname;
    useSSL = u.protocol === 'https:';
    if (u.port) port = Number(u.port);
  } catch {
    endpoint = rawEndpoint.replace(/^https?:\/\//, '');
  }
  return {
    endpoint,
    port,
    useSSL,
    region: env.S3_REGION || 'us-east-1',
    forcePathStyle: env.S3_FORCE_PATH_STYLE !== 'false',
    accessKey: env.S3_ACCESS_KEY || '',
    secretKey: env.S3_SECRET_KEY || '',
    bucket: env.S3_BUCKET || '',
  };
}
