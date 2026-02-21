'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArchiveItem } from '@/types/archive';

export default function ArchiveDetailPage() {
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

  const handleDelete = async () => {
    if (!confirm('정말 삭제하시겠습니까? 첨부된 파일도 함께 삭제됩니다.')) return;

    try {
      const response = await fetch(`/api/archives/${id}`, {
        method: 'DELETE',
      });
      const result = await response.json();

      if (result.success) {
        router.push('/');
      } else {
        alert('삭제에 실패했습니다.');
      }
    } catch (err) {
      alert('삭제 중 오류가 발생했습니다.');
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
      {/* 헤더 */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>{archive.title}</h1>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <a href={`/archives/${id}/edit`} className="btn btn-secondary">
              수정
            </a>
            <button onClick={handleDelete} className="btn btn-danger">
              삭제
            </button>
          </div>
        </div>

        {archive.description && (
          <p style={{ color: 'var(--secondary)', marginBottom: '1rem', fontSize: '1.125rem' }}>
            {archive.description}
          </p>
        )}

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <span className="tag">{archive.category}</span>
          {archive.tags.map((tag) => (
            <span key={tag} className="tag" style={{ backgroundColor: 'var(--secondary)' }}>
              {tag}
            </span>
          ))}
        </div>

        <p style={{ fontSize: '0.875rem', color: 'var(--secondary)' }}>
          생성: {new Date(archive.createdAt).toLocaleString('ko-KR')}
          {archive.updatedAt !== archive.createdAt && (
            <> · 수정: {new Date(archive.updatedAt).toLocaleString('ko-KR')}</>
          )}
        </p>
      </div>

      {/* 내용 */}
      {archive.content && (
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem' }}>내용</h2>
          <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.75' }}>
            {archive.content}
          </div>
        </div>
      )}

      {/* 첨부 파일 */}
      {archive.files.length > 0 && (
        <div className="card">
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem' }}>
            첨부 파일 ({archive.files.length})
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {archive.files.map((file) => (
              <div
                key={file.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '0.75rem',
                  border: '1px solid var(--border)',
                  borderRadius: '0.375rem',
                }}
              >
                {/* 미리보기 (이미지인 경우) */}
                {file.type === 'image' && (
                  <img
                    src={file.url}
                    alt={file.name}
                    style={{
                      width: '60px',
                      height: '60px',
                      objectFit: 'cover',
                      borderRadius: '0.25rem',
                    }}
                  />
                )}
                <div style={{ flex: 1 }}>
                  <a
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: 'var(--primary)', fontWeight: '500' }}
                  >
                    {file.name}
                  </a>
                  <p style={{ fontSize: '0.875rem', color: 'var(--secondary)' }}>
                    {file.type} · {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 목록으로 */}
      <div style={{ marginTop: '2rem' }}>
        <a href="/" style={{ color: 'var(--primary)' }}>
          ← 목록으로 돌아가기
        </a>
      </div>
    </div>
  );
}
