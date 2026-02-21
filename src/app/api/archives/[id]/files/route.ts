import { NextRequest, NextResponse } from 'next/server';
import { getArchiveById, addFileToArchive, removeFileFromArchive } from '@/services/archiveService';
import { uploadFileBuffer, deleteFile } from '@/services/storageService';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// POST /api/archives/[id]/files - 파일 업로드
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    // 아카이브 존재 확인
    const archive = await getArchiveById(id);
    if (!archive) {
      return NextResponse.json(
        { success: false, error: 'Archive not found' },
        { status: 404 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No file provided' },
        { status: 400 }
      );
    }

    // 파일 크기 제한 (10MB)
    const MAX_FILE_SIZE = 10 * 1024 * 1024;
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, error: 'File size exceeds 10MB limit' },
        { status: 400 }
      );
    }

    // File을 Buffer로 변환
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // GCS에 파일 업로드
    const fileAttachment = await uploadFileBuffer(
      id,
      buffer,
      file.name,
      file.type,
      file.size
    );

    // Firestore에 파일 정보 추가
    const updatedArchive = await addFileToArchive(id, fileAttachment);

    return NextResponse.json({
      success: true,
      data: {
        file: fileAttachment,
        archive: updatedArchive,
      },
    });
  } catch (error) {
    console.error('Error uploading file:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to upload file' },
      { status: 500 }
    );
  }
}

// DELETE /api/archives/[id]/files - 파일 삭제
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const fileId = searchParams.get('fileId');
    const fileName = searchParams.get('fileName');

    if (!fileId || !fileName) {
      return NextResponse.json(
        { success: false, error: 'File ID and file name are required' },
        { status: 400 }
      );
    }

    // 아카이브 존재 확인
    const archive = await getArchiveById(id);
    if (!archive) {
      return NextResponse.json(
        { success: false, error: 'Archive not found' },
        { status: 404 }
      );
    }

    // GCS에서 파일 삭제
    await deleteFile(id, fileId, fileName);

    // Firestore에서 파일 정보 제거
    const updatedArchive = await removeFileFromArchive(id, fileId);

    return NextResponse.json({
      success: true,
      data: updatedArchive,
    });
  } catch (error) {
    console.error('Error deleting file:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete file' },
      { status: 500 }
    );
  }
}
