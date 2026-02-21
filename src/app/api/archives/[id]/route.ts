import { NextRequest, NextResponse } from 'next/server';
import {
  getArchiveById,
  updateArchive,
  deleteArchive,
} from '@/services/archiveService';
import { deleteAllFilesForArchive } from '@/services/storageService';
import { UpdateArchiveInput } from '@/types/archive';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/archives/[id] - 단일 아카이브 조회
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const archive = await getArchiveById(id);

    if (!archive) {
      return NextResponse.json(
        { success: false, error: 'Archive not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: archive,
    });
  } catch (error) {
    console.error('Error fetching archive:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch archive' },
      { status: 500 }
    );
  }
}

// PATCH /api/archives/[id] - 아카이브 업데이트
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body: UpdateArchiveInput = await request.json();

    // 최소한 하나의 필드가 있어야 함
    if (Object.keys(body).length === 0) {
      return NextResponse.json(
        { success: false, error: 'No fields to update' },
        { status: 400 }
      );
    }

    const archive = await updateArchive(id, body);

    if (!archive) {
      return NextResponse.json(
        { success: false, error: 'Archive not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: archive,
    });
  } catch (error) {
    console.error('Error updating archive:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update archive' },
      { status: 500 }
    );
  }
}

// DELETE /api/archives/[id] - 아카이브 삭제
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    // 연관된 파일들도 삭제
    await deleteAllFilesForArchive(id);

    const success = await deleteArchive(id);

    if (!success) {
      return NextResponse.json(
        { success: false, error: 'Archive not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Archive deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting archive:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete archive' },
      { status: 500 }
    );
  }
}
