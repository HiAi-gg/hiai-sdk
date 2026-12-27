export declare const SDK_ENV_KEYS: {
    readonly publicApiUrl: "PUBLIC_API_URL";
    readonly internalApiUrl: "INTERNAL_API_URL";
    readonly jwtSecret: "JWT_SECRET";
    readonly jwtIssuer: "JWT_ISSUER";
    readonly jwtAudience: "JWT_AUDIENCE";
    readonly stripeSecret: "STRIPE_SECRET_KEY";
    readonly s3Endpoint: "S3_ENDPOINT";
    readonly s3Bucket: "S3_BUCKET";
    readonly s3AccessKey: "S3_ACCESS_KEY";
    readonly s3SecretKey: "S3_SECRET_KEY";
    readonly s3Region: "S3_REGION";
    readonly s3ForcePathStyle: "S3_FORCE_PATH_STYLE";
    readonly media: {
        readonly origin: "PUBLIC_MEDIA_ORIGIN";
        readonly prefix: "PUBLIC_MEDIA_PREFIX";
        readonly bucket: "PUBLIC_MEDIA_BUCKET";
    };
    readonly mail: {
        readonly apiUrl: "MAIL_API_URL";
        readonly apiKey: "MAIL_API_KEY";
        readonly timeoutMs: "MAIL_API_TIMEOUT_MS";
    };
};
