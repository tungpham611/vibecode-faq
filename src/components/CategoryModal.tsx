'use client';

import { useEffect, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { ICON_KINDS } from '@/lib/categories';
import type { IconKind } from '@/lib/types';
import CategoryIcon from './CategoryIcon';

export default function CategoryModal() {
  const { categoryModal, categories, createCategory, updateCategory, closeCategoryModal } = useApp();
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [icon, setIcon] = useState<IconKind>('info');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const editing = categoryModal !== null && categoryModal !== 'new';

  useEffect(() => {
    if (categoryModal === null) return;
    setError('');
    if (categoryModal === 'new') {
      setName('');
      setDesc('');
      setIcon('info');
    } else {
      const item = categories.find((c) => c.id === categoryModal);
      if (item) {
        setName(item.name);
        setDesc(item.desc ?? '');
        setIcon(item.icon);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryModal]);

  if (categoryModal === null) return null;

  const save = async () => {
    if (!name.trim()) {
      setError('Vui lòng nhập tên nhóm câu hỏi.');
      return;
    }
    setSaving(true);
    const result = editing ? await updateCategory(categoryModal as string, { name, desc, icon }) : await createCategory({ name, desc, icon });
    setSaving(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    closeCategoryModal();
  };

  return (
    <div className="modal-overlay modal-overlay--faq">
      <div className="modal-card modal-card--faq fade-in">
        <div className="modal-head">
          <h2 className="modal-title">{editing ? 'Chỉnh sửa nhóm câu hỏi' : 'Tạo nhóm câu hỏi mới'}</h2>
          <button className="icon-close-btn" onClick={closeCategoryModal}>
            ×
          </button>
        </div>

        <label className="field-label">Tên nhóm</label>
        <input
          className="field-input field-input--modal"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ví dụ: Bảo hiểm đơn hàng"
        />

        <label className="field-label">Mô tả (không bắt buộc)</label>
        <input
          className="field-input field-input--modal"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="Mô tả ngắn hiển thị dưới tên nhóm"
        />

        <label className="field-label">Icon</label>
        <div className="category-pills">
          {ICON_KINDS.map((k) => (
            <button
              key={k}
              className={`icon-pill ${icon === k ? 'icon-pill--active' : ''}`}
              onClick={() => setIcon(k)}
              aria-label={k}
            >
              <CategoryIcon kind={k} size={22} />
            </button>
          ))}
        </div>

        {error && <div className="form-error form-error--modal">{error}</div>}

        <div className="modal-actions">
          <button className="btn-modal-cancel" onClick={closeCategoryModal}>
            Huỷ
          </button>
          <button className="btn-modal-save" onClick={save} disabled={saving}>
            {saving ? 'Đang lưu…' : editing ? 'Cập nhật' : 'Lưu nhóm câu hỏi'}
          </button>
        </div>
      </div>
    </div>
  );
}
