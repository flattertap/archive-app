import { S3Client } from '@aws-sdk/client-s3';

// 네이버 클라우드 오브젝트 스토리지 설정
// AWS S3 호환 API 사용

const s3Client = new S3Client({
  region: process.env.NCLOUD_REGION || 'kr-standard',
  endpoint: process.env.NCLOUD_ENDPOINT || 'https://kr.object.ncloudstorage.com',
  credentials: {
    accessKeyId: process.env.NCLOUD_ACCESS_KEY || '',
    secretAccessKey: process.env.NCLOUD_SECRET_KEY || '',
  },
});

export const bucketName = process.env.NCLOUD_BUCKET_NAME || '';

export default s3Client;
