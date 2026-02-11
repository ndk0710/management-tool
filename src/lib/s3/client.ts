import { S3Client } from '@aws-sdk/client-s3';

const isLocal = process.env.S3_ENDPOINT !== undefined;

export const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'ap-northeast-1',
  ...(isLocal && {
    endpoint: process.env.S3_ENDPOINT,
    forcePathStyle: true,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'dummy',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'dummy',
    },
  }),
});

export const S3_BUCKET_NAME = process.env.S3_BUCKET_NAME || 'management-tool-files';
