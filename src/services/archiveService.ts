import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  Timestamp,
  DocumentSnapshot,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import {
  ArchiveItem,
  CreateArchiveInput,
  UpdateArchiveInput,
  ArchiveQueryOptions,
  PaginatedResponse,
  FileAttachment,
} from '@/types/archive';

const COLLECTION_NAME = 'archives';

// Firestore 문서를 ArchiveItem으로 변환
function docToArchiveItem(doc: DocumentSnapshot): ArchiveItem {
  const data = doc.data();
  if (!data) {
    throw new Error('Document data is undefined');
  }

  return {
    id: doc.id,
    title: data.title,
    description: data.description,
    content: data.content,
    category: data.category,
    tags: data.tags || [],
    files: data.files || [],
    createdAt: data.createdAt?.toDate() || new Date(),
    updatedAt: data.updatedAt?.toDate() || new Date(),
  };
}

// ==================== CREATE ====================

/**
 * 새로운 아카이브 아이템 생성
 */
export async function createArchive(input: CreateArchiveInput): Promise<ArchiveItem> {
  const now = Timestamp.now();

  const docData = {
    title: input.title,
    description: input.description,
    content: input.content,
    category: input.category,
    tags: input.tags,
    files: [],
    createdAt: now,
    updatedAt: now,
  };

  const docRef = await addDoc(collection(db, COLLECTION_NAME), docData);

  return {
    id: docRef.id,
    ...input,
    files: [],
    createdAt: now.toDate(),
    updatedAt: now.toDate(),
  };
}

// ==================== READ ====================

/**
 * ID로 단일 아카이브 아이템 조회
 */
export async function getArchiveById(id: string): Promise<ArchiveItem | null> {
  const docRef = doc(db, COLLECTION_NAME, id);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  return docToArchiveItem(docSnap);
}

/**
 * 모든 아카이브 아이템 조회 (페이지네이션 지원)
 */
export async function getArchives(
  options: ArchiveQueryOptions = {}
): Promise<PaginatedResponse<ArchiveItem>> {
  const {
    category,
    tags,
    page = 1,
    pageSize = 10,
    orderBy: orderField = 'createdAt',
    orderDirection = 'desc',
  } = options;

  let q = query(collection(db, COLLECTION_NAME));

  // 카테고리 필터
  if (category) {
    q = query(q, where('category', '==', category));
  }

  // 태그 필터 (array-contains-any 사용)
  if (tags && tags.length > 0) {
    q = query(q, where('tags', 'array-contains-any', tags));
  }

  // 정렬
  q = query(q, orderBy(orderField, orderDirection));

  // 페이지네이션
  q = query(q, limit(pageSize + 1)); // 다음 페이지 존재 여부 확인을 위해 +1

  const querySnapshot = await getDocs(q);
  const items: ArchiveItem[] = [];

  querySnapshot.forEach((doc) => {
    items.push(docToArchiveItem(doc));
  });

  const hasMore = items.length > pageSize;
  if (hasMore) {
    items.pop(); // 초과된 아이템 제거
  }

  return {
    items,
    total: items.length,
    page,
    pageSize,
    hasMore,
  };
}

/**
 * 카테고리별 아카이브 조회
 */
export async function getArchivesByCategory(
  category: string,
  pageSize: number = 10
): Promise<ArchiveItem[]> {
  const q = query(
    collection(db, COLLECTION_NAME),
    where('category', '==', category),
    orderBy('createdAt', 'desc'),
    limit(pageSize)
  );

  const querySnapshot = await getDocs(q);
  const items: ArchiveItem[] = [];

  querySnapshot.forEach((doc) => {
    items.push(docToArchiveItem(doc));
  });

  return items;
}

/**
 * 태그로 아카이브 검색
 */
export async function getArchivesByTag(
  tag: string,
  pageSize: number = 10
): Promise<ArchiveItem[]> {
  const q = query(
    collection(db, COLLECTION_NAME),
    where('tags', 'array-contains', tag),
    orderBy('createdAt', 'desc'),
    limit(pageSize)
  );

  const querySnapshot = await getDocs(q);
  const items: ArchiveItem[] = [];

  querySnapshot.forEach((doc) => {
    items.push(docToArchiveItem(doc));
  });

  return items;
}

// ==================== UPDATE ====================

/**
 * 아카이브 아이템 업데이트
 */
export async function updateArchive(
  id: string,
  input: UpdateArchiveInput
): Promise<ArchiveItem | null> {
  const docRef = doc(db, COLLECTION_NAME, id);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  const updateData = {
    ...input,
    updatedAt: Timestamp.now(),
  };

  await updateDoc(docRef, updateData);

  // 업데이트된 문서 반환
  const updatedDoc = await getDoc(docRef);
  return docToArchiveItem(updatedDoc);
}

/**
 * 아카이브에 파일 첨부 추가
 */
export async function addFileToArchive(
  archiveId: string,
  file: FileAttachment
): Promise<ArchiveItem | null> {
  const docRef = doc(db, COLLECTION_NAME, archiveId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  const data = docSnap.data();
  const currentFiles = data.files || [];

  await updateDoc(docRef, {
    files: [...currentFiles, file],
    updatedAt: Timestamp.now(),
  });

  const updatedDoc = await getDoc(docRef);
  return docToArchiveItem(updatedDoc);
}

/**
 * 아카이브에서 파일 제거
 */
export async function removeFileFromArchive(
  archiveId: string,
  fileId: string
): Promise<ArchiveItem | null> {
  const docRef = doc(db, COLLECTION_NAME, archiveId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  const data = docSnap.data();
  const currentFiles: FileAttachment[] = data.files || [];
  const updatedFiles = currentFiles.filter((f) => f.id !== fileId);

  await updateDoc(docRef, {
    files: updatedFiles,
    updatedAt: Timestamp.now(),
  });

  const updatedDoc = await getDoc(docRef);
  return docToArchiveItem(updatedDoc);
}

// ==================== DELETE ====================

/**
 * 아카이브 아이템 삭제
 */
export async function deleteArchive(id: string): Promise<boolean> {
  const docRef = doc(db, COLLECTION_NAME, id);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return false;
  }

  await deleteDoc(docRef);
  return true;
}
