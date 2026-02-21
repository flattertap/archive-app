import { NextRequest, NextResponse } from 'next/server';
import {
  createArchive,
  getArchives,
} from '@/services/archiveService';
import { CreateArchiveInput, ArchiveQueryOptions } from '@/types/archive';

// GET /api/archives - 아카이브 목록 조회
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    const options: ArchiveQueryOptions = {
      category: searchParams.get('category') || undefined,
      tags: searchParams.get('tags')?.split(',').filter(Boolean) || undefined,
      page: Number(searchParams.get('page')) || 1,
      pageSize: Number(searchParams.get('pageSize')) || 10,
      orderBy: (searchParams.get('orderBy') as ArchiveQueryOptions['orderBy']) || 'createdAt',
      orderDirection:
        (searchParams.get('orderDirection') as ArchiveQueryOptions['orderDirection']) || 'desc',
    };

    const result = await getArchives(options);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Error fetching archives:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch archives' },
      { status: 500 }
    );
  }
}

// POST /api/archives - 새 아카이브 생성
export async function POST(request: NextRequest) {
  try {
    const body: CreateArchiveInput = await request.json();

    // 유효성 검사
    if (!body.title || !body.title.trim()) {
      return NextResponse.json(
        { success: false, error: 'Title is required' },
        { status: 400 }
      );
    }

    const archive = await createArchive({
      title: body.title.trim(),
      description: body.description || '',
      content: body.content || '',
      category: body.category || 'other',
      tags: body.tags || [],
    });

    return NextResponse.json(
      { success: true, data: archive },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating archive:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create archive' },
      { status: 500 }
    );
  }
}
