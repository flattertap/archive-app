'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import ArchiveForm from '@/components/ArchiveForm';
import { ArchiveItem, CreateArchiveInput, FileAttachment } from '@/types/archive';

export default function EditArchivePage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const [archive, setArchive] = useState<ArchiveItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchArchive();
  }, [id]);

  const fetchArchive = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/archives/${id}`);
      const result = await response.json();

      if (result.success) {
        setArchive(result.data);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('아카이브를 불러오는 데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data: CreateArchiveInput) => {
    const response = await fetch(`/api/archives/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (result.success) {
      router.push(`/archives/${id}`);
    } else {
      throw new Error(result.error);
    }
  };

  const handleFileUpload = async (file: File): Promise<FileAttachment | null> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`/api/archives/${id}/files`, {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();

    if (result.success) {
      return result.data.file;
    }
    return null;
  };

  const handleFileDelete = async (fileId: string, fileName: string) => {
    const response = await fetch(
      `/api/archives/${id}/files?fileId=${fileId}&fileName=${encodeURIComponent(fileName)}`,
      {
        method: 'DELETE',
      }
    );

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.error);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem' }}>
        <p>로딩 중...</p>
      </div>
    );
  }

  if (error || !archive) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', color: '#ef4444' }}>
        <p>{error || '아카이브를 찾을 수 없습니다.'}</p>
        <a href="/" className="btn btn-primary" style={{ marginTop: '1rem', display: 'inline-block' }}>
          목록으로
        </a>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '2rem' }}>
        아카이브 수정
      </h1>
      <ArchiveForm
        initialData={archive}
        onSubmit={handleSubmit}
        onFileUpload={handleFileUpload}
        onFileDelete={handleFileDelete}
        isEditing
      />
    </div>
  );
}
