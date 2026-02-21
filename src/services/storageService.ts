import {
  PutObjectCommand,
  DeleteObjectCommand,
  ListObjectsV2Command,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import s3Client, { bucketName } from '@/lib/ncloud';
import { FileAttachment } from '@/types/archive';
import { v4 as uuidv4 } from 'uuid';

// 파일 타입 판별
function getFileType(mimeType: string): FileAttachment['type'] {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType.startsWith('audio/')) return 'audio';
  if (
    mimeType.includes('pdf') ||
    mimeType.includes('document') ||
    mimeType.includes('text') ||
    mimeType.includes('spreadsheet')
  ) {
    return 'document';
  }
  return 'other';
}

/**
 * 단일 파일 업로드
 */
export async function uploadFileBuffer(
  archiveId: string,
  buffer: Buffer,
  originalName: string,
  mimeType: string,
  size: number
): Promise<FileAttachment> {
  const fileId = uuidv4();
  const extension = originalName.split('.').pop() || '';
  const fileName = `${fileId}.${extension}`;
  const filePath = `archives/${archiveId}/${fileName}`;

  // 네이버 클라우드에 파일 업로드
  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: filePath,
    Body: buffer,
    ContentType: mimeType,
    Metadata: {
      originalName: encodeURIComponent(originalName),
    },
  });

  await s3Client.send(command);

  // Signed URL 생성 (7일 유효)
  const getCommand = new GetObjectCommand({
    Bucket: bucketName,
    Key: filePath,
  });
  const signedUrl = await getSignedUrl(s3Client, getCommand, { expiresIn: 7 * 24 * 60 * 60 });

  return {
    id: fileId,
    name: originalName,
    url: signedUrl,
    type: getFileType(mimeType),
    size: size,
    mimeType: mimeType,
  };
}

/**
 * 다중 파일 업로드
 */
export async function uploadFilesBuffer(
  archiveId: string,
  files: { buffer: Buffer; originalName: string; mimeType: string; size: number }[]
): Promise<FileAttachment[]> {
  const uploadPromises = files.map((file) =>
    uploadFileBuffer(archiveId, file.buffer, file.originalName, file.mimeType, file.size)
  );
  return Promise.all(uploadPromises);
}

/**
 * 파일 삭제
 */
export async function deleteFile(
  archiveId: string,
  fileId: string,
  fileName: string
): Promise<boolean> {
  try {
    const extension = fileName.split('.').pop() || '';
    const filePath = `archives/${archiveId}/${fileId}.${extension}`;

    const command = new DeleteObjectCommand({
      Bucket: bucketName,
      Key: filePath,
    });

    await s3Client.send(command);
    return true;
  } catch (error) {
    console.error('Error deleting file:', error);
    return false;
  }
}

/**
 * 아카이브의 모든 파일 삭제
 */
export async function deleteAllFilesForArchive(archiveId: string): Promise<boolean> {
  try {
    const prefix = `archives/${archiveId}/`;

    // 파일 목록 조회
    const listCommand = new ListObjectsV2Command({
      Bucket: bucketName,
      Prefix: prefix,
    });

    const listResult = await s3Client.send(listCommand);

    if (!listResult.Contents || listResult.Contents.length === 0) {
      return true;
    }

    // 각 파일 삭제
    const deletePromises = listResult.Contents.map((obj) => {
      const deleteCommand = new DeleteObjectCommand({
        Bucket: bucketName,
        Key: obj.Key!,
      });
      return s3Client.send(deleteCommand);
    });

    await Promise.all(deletePromises);
    return true;
  } catch (error) {
    console.error('Error deleting all files:', error);
    return false;
  }
}

/**
 * 파일 다운로드 URL 가져오기 (Signed URL 갱신)
 */
export async function getFileDownloadURL(
  archiveId: string,
  fileId: string,
  extension: string
): Promise<string | null> {
  try {
    const filePath = `archives/${archiveId}/${fileId}.${extension}`;

    const command = new GetObjectCommand({
      Bucket: bucketName,
      Key: filePath,
    });

    const signedUrl = await getSignedUrl(s3Client, command, { expiresIn: 7 * 24 * 60 * 60 });
    return signedUrl;
  } catch (error) {
    console.error('Error getting download URL:', error);
    return null;
  }
}

/**
 * 아카이브의 모든 파일 목록 조회
 */
export async function listFilesForArchive(
  archiveId: string
): Promise<{ name: string; url: string }[]> {
  try {
    const prefix = `archives/${archiveId}/`;

    const listCommand = new ListObjectsV2Command({
      Bucket: bucketName,
      Prefix: prefix,
    });

    const listResult = await s3Client.send(listCommand);

    if (!listResult.Contents) {
      return [];
    }

    const fileInfoPromises = listResult.Contents.map(async (obj) => {
      const command = new GetObjectCommand({
        Bucket: bucketName,
        Key: obj.Key!,
      });
      const signedUrl = await getSignedUrl(s3Client, command, { expiresIn: 7 * 24 * 60 * 60 });

      return {
        name: obj.Key!.split('/').pop() || '',
        url: signedUrl,
      };
    });

    return Promise.all(fileInfoPromises);
  } catch (error) {
    console.error('Error listing files:', error);
    return [];
  }
}
