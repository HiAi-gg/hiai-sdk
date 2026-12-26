import { MEDIA_ENV_KEYS } from './media';
import { MAIL_ENV_KEYS } from './mail';

export const SDK_ENV_KEYS = {
  publicApiUrl: 'PUBLIC_API_URL',
  internalApiUrl: 'INTERNAL_API_URL',
  jwtSecret: 'JWT_SECRET',
  jwtIssuer: 'JWT_ISSUER',
  jwtAudience: 'JWT_AUDIENCE',
  stripeSecret: 'STRIPE_SECRET_KEY',
  s3Endpoint: 'S3_ENDPOINT',
  s3Bucket: 'S3_BUCKET',
  s3AccessKey: 'S3_ACCESS_KEY',
  s3SecretKey: 'S3_SECRET_KEY',
  s3Region: 'S3_REGION',
  s3ForcePathStyle: 'S3_FORCE_PATH_STYLE',
  media: MEDIA_ENV_KEYS,
  mail: MAIL_ENV_KEYS,
} as const;
