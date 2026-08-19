'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import CategoryIcon from './CategoryIcon';
import SearchBox from './SearchBox';
import EditDeleteButtons from './EditDeleteButtons';

export default function HomeView() {
  const router = useRouter();
  const { faqs, categories, isAdmin, togglePinned, openCategoryModal, deleteCategory } = useApp();
  const pinned = faqs.filter((f) => f.pinned);
  const unpinned = faqs.filter((f) => !f.pinned);
  const visibleCats = categories.filter((c) => !c.hidden);
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <SearchBox />

          <div className="pinned-box">
            <div className="pinned-heading">Vấn đề thường gặp</div>
            <div className="pinned-list">
              {pinned.map((f, i) => (
                <span key={f.id}>
                  <a
                    href="#"
                    className="pinned-link"
                    onClick={(e) => {
                      e.preventDefault();
                      router.push(`/c/${f.category}?open=${f.id}`);
                    }}
                  >
                    {f.question}
                  </a>
                  {isAdmin && (
                    <button className="pinned-unpin" title="Bỏ ghim" onClick={() => togglePinned(f.id)}>
                      ×
                    </button>
                  )}
                  {i < pinned.length - 1 && <span className="pinned-sep">/</span>}
                </span>
              ))}
              {pinned.length === 0 && <span style={{ fontSize: 14, color: 'var(--text-secondary-2)' }}>Chưa có câu hỏi được ghim.</span>}
            </div>

            {isAdmin && (
              <>
                <a
                  href="#"
                  className="pinned-add-link"
                  onClick={(e) => {
                    e.preventDefault();
                    setPickerOpen((v) => !v);
                  }}
                >
                  {pickerOpen ? 'Đóng' : '+ Ghim câu hỏi khác'}
                </a>
                {pickerOpen && (
                  <div className="pin-picker fade-in">
                    {unpinned.map((f) => (
                      <button
                        key={f.id}
                        className="pin-picker-row"
                        onClick={() => {
                          togglePinned(f.id);
                        }}
                      >
                        <span>{f.question}</span>
                        <span className="pin-picker-cat">Ghim</span>
                      </button>
                    ))}
                    {unpinned.length === 0 && <div className="pin-picker-empty">Không còn câu hỏi nào để ghim.</div>}
                  </div>
                )}
              </>
            )}
          </div>

          <button className="notice-card" onClick={() => router.push('/c/notice')}>
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#3cb8ab" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
              <path d="M13.7 21a2 2 0 0 1-3.4 0"></path>
            </svg>
            <div>
              <div className="notice-title">Thông báo mới</div>
              <div className="notice-subtitle">Liên quan đến gian lận và biển thủ, bảo trì hệ thống, các thông báo khác</div>
            </div>
          </button>
        </div>
      </section>

      <main className="home-main">
        <div className="home-main-heading">Các câu hỏi về</div>
        <div className="cat-grid">
          {visibleCats.map((cat) => (
            <div key={cat.id} className="cat-card" role="button" tabIndex={0} onClick={() => router.push(`/c/${cat.id}`)}>
              <span className="cat-card-icon">
                <CategoryIcon kind={cat.icon} />
              </span>
              <div className="cat-card-body">
                <div className="cat-card-name">{cat.name}</div>
                {cat.desc && <div className="cat-card-desc">{cat.desc}</div>}
              </div>
              {isAdmin && (
                <div className="cat-card-actions">
                  <EditDeleteButtons
                    onEdit={() => openCategoryModal(cat.id)}
                    onDelete={() => deleteCategory(cat.id)}
                  />
                </div>
              )}
            </div>
          ))}
          {isAdmin && (
            <button className="cat-card-add" onClick={() => openCategoryModal('new')}>
              + Thêm nhóm câu hỏi
            </button>
          )}
        </div>
      </main>
    </>
  );
}
