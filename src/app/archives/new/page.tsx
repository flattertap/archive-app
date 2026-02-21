'use client';

import { useRouter } from 'next/navigation';
import ArchiveForm from '@/components/ArchiveForm';
import { CreateArchiveInput } from '@/types/archive';

export default function NewArchivePage() {
  const router = useRouter();

  const handleSubmit = async (data: CreateArchiveInput) => {
    const response = await fetch('/api/archives', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (result.success) {
      // 생성된 아카이브 편집 페이지로 이동 (파일 업로드 가능)
      router.push(`/archives/${result.data.id}/edit`);
    } else {
      throw new Error(result.error);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '2rem' }}>
        새 아카이브
      </h1>
      <ArchiveForm onSubmit={handleSubmit} />
    </div>
  );
}
