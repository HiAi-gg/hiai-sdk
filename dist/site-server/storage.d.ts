type S3ClientLike = {
    send: (command: unknown) => Promise<unknown>;
};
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
export declare class StorageService {
    private _client;
    private bucket;
    private bucketVerified;
    constructor(config: StorageConfig);
    get client(): S3ClientLike;
    private ensureBucket;
    bucketExists(): Promise<boolean>;
    makeBucket(): Promise<void>;
    setBucketPolicy(policy: string): Promise<void>;
    upload(filename: string, buffer: Buffer, metaData?: Record<string, string>): Promise<void>;
    download(filename: string): Promise<NodeJS.ReadableStream>;
    getPresignedUrl(filename: string, expiry?: number): Promise<string>;
    listObjects(prefix: string, options?: {
        limit?: number;
        cursor?: string;
    }): Promise<StorageListResult>;
    statObject(filename: string): Promise<{
        metaData?: Record<string, string>;
    }>;
    removeObject(filename: string): Promise<void>;
}
export declare function storageConfigFromEnv(env?: Record<string, string | undefined>): StorageConfig;
export {};
