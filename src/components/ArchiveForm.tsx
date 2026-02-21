'use client';

import { useState, FormEvent, ChangeEvent } from 'react';
import { CreateArchiveInput, ArchiveItem, FileAttachment } from '@/types/archive';

interface ArchiveFormProps {
  initialData?: ArchiveItem;
  onSubmit: (data: CreateArchiveInput) => Promise<void>;
  onFileUpload?: (file: File) => Promise<FileAttachment | null>;
  onFileDelete?: (fileId: string, fileName: string) => Promise<void>;
  isEditing?: boolean;
}

const CATEGORIES = [
  { value: 'article', label: '글' },
  { value: 'note', label: '메모' },
  { value: 'image', label: '이미지' },
  { value: 'video', label: '비디오' },
  { value: 'audio', label: '오디오' },
  { value: 'document', label: '문서' },
  { value: 'link', label: '링크' },
  { value: 'other', label: '기타' },
];

export default function ArchiveForm({
  initialData,
  onSubmit,
  onFileUpload,
  onFileDelete,
  isEditing = false,
}: ArchiveFormProps) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [content, setContent] = useState(initialData?.content || '');
  const [category, setCategory] = useState(initialData?.category || 'other');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>(initialData?.tags || []);
  const [files, setFiles] = useState<FileAttachment[]>(initialData?.files || []);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleAddTag = () => {
    const trimmedTag = tagInput.trim();
    if (trimmedTag && !tags.includes(trimmedTag)) {
      setTags([...tags, trimmedTag]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !onFileUpload) return;

    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const uploadedFile = await onFileUpload(file);
      if (uploadedFile) {
        setFiles([...files, uploadedFile]);
      }
    } catch (error) {
      alert('파일 업로드에 실패했습니다.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleFileDelete = async (fileId: string, fileName: string) => {
    if (!onFileDelete) return;
    if (!confirm('파일을 삭제하시겠습니까?')) return;

    try {
      await onFileDelete(fileId, fileName);
      setFiles(files.filter((f) => f.id !== fileId));
    } catch (error) {
      alert('파일 삭제에 실패했습니다.');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      alert('제목을 입력해주세요.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        content: content.trim(),
        category,
        tags,
      });
    } catch (error) {
      alert('저장에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* 제목 */}
      <div>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
          제목 *
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="input"
          placeholder="아카이브 제목"
          required
        />
      </div>

      {/* 설명 */}
      <div>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
          설명
        </label>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="input"
          placeholder="간단한 설명"
        />
      </div>

      {/* 카테고리 */}
      <div>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
          카테고리
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="input"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>
      </div>

      {/* 태그 */}
      <div>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
          태그
        </label>
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="input"
            placeholder="태그 입력 후 Enter"
            style={{ flex: 1 }}
          />
          <button type="button" onClick={handleAddTag} className="btn btn-secondary">
            추가
          </button>
        </div>
        {tags.length > 0 && (
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {tags.map((tag) => (
              <span
                key={tag}
                className="tag"
                style={{ cursor: 'pointer' }}
                onClick={() => handleRemoveTag(tag)}
              >
                {tag} ×
              </span>
            ))}
          </div>
        )}
      </div>

      {/* 내용 */}
      <div>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
          내용
        </label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="textarea"
          placeholder="상세 내용"
          rows={10}
        />
      </div>

      {/* 파일 업로드 (편집 모드에서만) */}
      {isEditing && onFileUpload && (
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
            첨부 파일
          </label>
          <input
            type="file"
            onChange={handleFileChange}
            disabled={uploading}
            style={{ marginBottom: '1rem' }}
          />
          {uploading && <p style={{ color: 'var(--secondary)' }}>업로드 중...</p>}

          {files.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {files.map((file) => (
                <div
                  key={file.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.5rem',
                    border: '1px solid var(--border)',
                    borderRadius: '0.375rem',
                  }}
                >
                  <div>
                    <a href={file.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)' }}>
                      {file.name}
                    </a>
                    <span style={{ marginLeft: '0.5rem', color: 'var(--secondary)', fontSize: '0.875rem' }}>
                      ({(file.size / 1024).toFixed(1)} KB)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleFileDelete(file.id, file.name)}
                    className="btn btn-danger"
                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}
                  >
                    삭제
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 제출 버튼 */}
      <div style={{ display: 'flex', gap: '1rem' }}>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? '저장 중...' : isEditing ? '수정' : '생성'}
        </button>
        <a href="/" className="btn btn-secondary">
          취소
        </a>
      </div>
    </form>
  );
}
