'use client';

import { useState, useEffect } from 'react';
import { ArchiveItem } from '@/types/archive';

export default function Home() {
  const [archives, setArchives] = useState<ArchiveItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchArchives();
  }, []);

  const fetchArchives = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/archives');
      const result = await response.json();

      if (result.success) {
        setArchives(result.data.items);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('아카이브를 불러오는 데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('정말 삭제하시겠습니까?')) return;

    try {
      const response = await fetch(`/api/archives/${id}`, {
        method: 'DELETE',
      });
      const result = await response.json();

      if (result.success) {
        setArchives((prev) => prev.filter((a) => a.id !== id));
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

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', color: '#ef4444' }}>
        <p>{error}</p>
        <button onClick={fetchArchives} className="btn btn-primary" style={{ marginTop: '1rem' }}>
          다시 시도
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '2rem' }}>
        아카이브 목록
      </h1>

      {archives.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--secondary)', marginBottom: '1rem' }}>
            아직 아카이브가 없습니다.
          </p>
          <a href="/archives/new" className="btn btn-primary">
            첫 아카이브 만들기
          </a>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {archives.map((archive) => (
            <div key={archive.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <a href={`/archives/${archive.id}`}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.5rem' }}>
                      {archive.title}
                    </h2>
                  </a>
                  {archive.description && (
                    <p style={{ color: 'var(--secondary)', marginBottom: '0.75rem' }}>
                      {archive.description}
                    </p>
                  )}
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                    <span className="tag">{archive.category}</span>
                    {archive.tags.map((tag) => (
                      <span key={tag} className="tag" style={{ backgroundColor: 'var(--secondary)' }}>
                        {tag}
                      </span>
                    ))}
                  </div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--secondary)' }}>
                    {new Date(archive.createdAt).toLocaleDateString('ko-KR')}
                    {archive.files.length > 0 && ` · 파일 ${archive.files.length}개`}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <a href={`/archives/${archive.id}/edit`} className="btn btn-secondary">
                    수정
                  </a>
                  <button
                    onClick={() => handleDelete(archive.id)}
                    className="btn btn-danger"
                  >
                    삭제
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
