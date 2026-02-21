// 아카이브 아이템 타입 정의
export interface ArchiveItem {
  id: string;
  title: string;
  description: string;
  content: string;
  category: string;
  tags: string[];
  // 미디어 파일 정보
  files: FileAttachment[];
  // 메타데이터
  createdAt: Date;
  updatedAt: Date;
}

// 파일 첨부 정보
export interface FileAttachment {
  id: string;
  name: string;
  url: string;
  type: 'image' | 'video' | 'audio' | 'document' | 'other';
  size: number;
  mimeType: string;
}

// 아카이브 생성 시 필요한 데이터
export interface CreateArchiveInput {
  title: string;
  description: string;
  content: string;
  category: string;
  tags: string[];
}

// 아카이브 업데이트 시 필요한 데이터
export interface UpdateArchiveInput {
  title?: string;
  description?: string;
  content?: string;
  category?: string;
  tags?: string[];
}

// 카테고리 타입
export type ArchiveCategory =
  | 'article'
  | 'note'
  | 'image'
  | 'video'
  | 'audio'
  | 'document'
  | 'link'
  | 'other';

// 페이지네이션 응답
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// 검색/필터 옵션
export interface ArchiveQueryOptions {
  category?: string;
  tags?: string[];
  search?: string;
  page?: number;
  pageSize?: number;
  orderBy?: 'createdAt' | 'updatedAt' | 'title';
  orderDirection?: 'asc' | 'desc';
}
