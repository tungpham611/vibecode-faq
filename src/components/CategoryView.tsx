'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { renderRichText } from '@/lib/richText';
import EditDeleteButtons from './EditDeleteButtons';

export default function CategoryView({ catId }: { catId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { faqs, isAdmin, deleteFaq, openFaqModal, getCategory, isKnownCategory } = useApp();

  const [openId, setOpenId] = useState<number | null>(() => {
    const raw = searchParams.get('open');
    return raw ? Number(raw) : null;
  });

  useEffect(() => {
    const raw = searchParams.get('open');
    setOpenId(raw ? Number(raw) : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catId, searchParams.get('open')]);

  const category = getCategory(catId);
  const catFaqs = faqs.filter((f) => f.category === catId);

  return (
    <section className="cat-hero">
      <div className="cat-hero-inner">
        <a
          href="#"
          className="breadcrumb"
          onClick={(e) => {
            e.preventDefault();
            router.push('/');
          }}
        >
          Trang chủ Giải Pháp
        </a>
        <h1 className="cat-h1">{category.name}</h1>

        <div className="cat-section-header">
          <span className="cat-section-q">Q</span>
          <span className="cat-section-title">{category.name}</span>
        </div>
        <div className="cat-section-rule" />

        {catFaqs.map((f) => {
          const open = openId === f.id;
          return (
            <div key={f.id} className="faq-row">
              <div
                className="faq-row-head"
                role="button"
                tabIndex={0}
                onClick={() => setOpenId(open ? null : f.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setOpenId(open ? null : f.id);
                }}
              >
                <span className="faq-question">{f.question}</span>
                {isAdmin && (
                  <EditDeleteButtons
                    onEdit={() => openFaqModal(f.id)}
                    onDelete={() => deleteFaq(f.id)}
                  />
                )}
              </div>
              {open && (
                <div className="faq-answer fade-in">
                  {renderRichText(f.answer)}
                  <div className="faq-answer-updated">Cập nhật: {f.updated}</div>
                </div>
              )}
            </div>
          );
        })}

        {catFaqs.length === 0 && <div className="cat-empty">Chưa có câu hỏi trong mục này.</div>}

        {isAdmin && (
          <div className="cat-create-link">
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                openFaqModal('new', isKnownCategory(catId) ? catId : 'about');
              }}
            >
              + Tạo câu hỏi trong mục này
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
