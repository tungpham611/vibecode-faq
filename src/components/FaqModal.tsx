'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import type { CategoryId } from '@/lib/types';
import { renderRichText } from '@/lib/richText';

const MAX_IMAGE_BYTES = 1.5 * 1024 * 1024;

export default function FaqModal() {
  const router = useRouter();
  const { faqModal, faqModalDefaultCat, faqs, categories, createFaq, updateFaq, closeFaqModal, showToast } = useApp();
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [category, setCategory] = useState<CategoryId>('about');
  const [pinned, setPinned] = useState(false);
  const [error, setError] = useState('');
  const [linkFormOpen, setLinkFormOpen] = useState(false);
  const [linkLabel, setLinkLabel] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const editing = faqModal !== null && faqModal !== 'new';

  useEffect(() => {
    if (faqModal === null) return;
    setError('');
    if (faqModal === 'new') {
      setQuestion('');
      setAnswer('');
      setCategory(faqModalDefaultCat);
      setPinned(false);
    } else {
      const item = faqs.find((f) => f.id === faqModal);
      if (item) {
        setQuestion(item.question);
        setAnswer(item.answer);
        setCategory(item.category);
        setPinned(item.pinned);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [faqModal]);

  if (faqModal === null) return null;

  const insertAtCursor = (token: string) => {
    const el = textareaRef.current;
    const start = el?.selectionStart ?? answer.length;
    const end = el?.selectionEnd ?? answer.length;
    setAnswer(answer.slice(0, start) + token + answer.slice(end));
    // Restore focus so the admin can keep typing after inserting.
    requestAnimationFrame(() => el?.focus());
  };

  const openLinkForm = () => {
    setLinkLabel('');
    setLinkUrl('');
    setLinkFormOpen(true);
  };

  const confirmLink = () => {
    if (!linkUrl.trim()) return;
    insertAtCursor(`[${linkLabel.trim() || linkUrl.trim()}](${linkUrl.trim()})`);
    setLinkFormOpen(false);
  };

  const pickImage = () => fileInputRef.current?.click();

  const onImageSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) {
      setError('Ảnh quá lớn, vui lòng chọn ảnh dưới 1.5MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        insertAtCursor(`![${file.name}](${reader.result})`);
      }
    };
    reader.readAsDataURL(file);
  };

  const save = async () => {
    if (!question.trim() || !answer.trim()) {
      setError('Vui lòng nhập đầy đủ câu hỏi và câu trả lời.');
      return;
    }
    setSaving(true);
    if (editing) {
      const result = await updateFaq(faqModal as number, { question, answer, category, pinned });
      setSaving(false);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      showToast('Đã cập nhật câu hỏi');
      router.push(`/c/${category}?open=${faqModal}`);
    } else {
      const result = await createFaq({ question, answer, category, pinned });
      setSaving(false);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      showToast('Đã lưu câu hỏi mới');
      router.push(`/c/${category}?open=${result.item.id}`);
    }
    closeFaqModal();
  };

  return (
    <div className="modal-overlay modal-overlay--faq">
      <div className="modal-card modal-card--faq fade-in">
        <div className="modal-head">
          <h2 className="modal-title">{editing ? 'Chỉnh sửa câu hỏi' : 'Tạo câu hỏi mới'}</h2>
          <button className="icon-close-btn" onClick={closeFaqModal}>
            ×
          </button>
        </div>

        <label className="field-label">Câu hỏi</label>
        <input
          className="field-input field-input--modal"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ví dụ: AFTEE có tính phí trễ hạn không?"
        />

        <label className="field-label">Câu trả lời</label>
        <div className="editor-toolbar">
          <button type="button" className="editor-toolbar-btn" onClick={openLinkForm}>
            🔗 Chèn liên kết
          </button>
          <button type="button" className="editor-toolbar-btn" onClick={pickImage}>
            🖼 Chèn ảnh
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={onImageSelected} />
        </div>

        {linkFormOpen && (
          <div className="inline-form fade-in">
            <input
              className="field-input"
              value={linkLabel}
              onChange={(e) => setLinkLabel(e.target.value)}
              placeholder="Văn bản hiển thị (để trống dùng URL)"
            />
            <input
              className="field-input"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://..."
              onKeyDown={(e) => {
                if (e.key === 'Enter') confirmLink();
              }}
            />
            <div className="modal-actions" style={{ marginTop: 0 }}>
              <button className="btn-modal-cancel" onClick={() => setLinkFormOpen(false)}>
                Huỷ
              </button>
              <button className="btn-modal-save" onClick={confirmLink}>
                Chèn liên kết
              </button>
            </div>
          </div>
        )}

        <textarea
          ref={textareaRef}
          className="field-textarea"
          rows={5}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Nội dung giải đáp…"
        />

        {answer.trim() && (
          <>
            <div className="editor-preview-label">Xem trước</div>
            <div className="editor-preview">{renderRichText(answer)}</div>
          </>
        )}

        <label className="field-label">Danh mục</label>
        <div className="category-pills">
          {categories.map((c) => (
            <button
              key={c.id}
              className={`category-pill ${category === c.id ? 'category-pill--active' : ''}`}
              onClick={() => setCategory(c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>

        <label className="field-label" style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
          <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} />
          Ghim vào &quot;Vấn đề thường gặp&quot;
        </label>

        {error && <div className="form-error form-error--modal">{error}</div>}

        <div className="modal-actions">
          <button className="btn-modal-cancel" onClick={closeFaqModal}>
            Huỷ
          </button>
          <button className="btn-modal-save" onClick={save} disabled={saving}>
            {saving ? 'Đang lưu…' : editing ? 'Cập nhật' : 'Lưu câu hỏi'}
          </button>
        </div>
      </div>
    </div>
  );
}
