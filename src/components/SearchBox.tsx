'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';

export default function SearchBox() {
  const router = useRouter();
  const { faqs, isAdmin, openFaqModal, getCategory } = useApp();
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const results = useMemo(() => {
    if (!q) return [];
    return faqs.filter((f) => f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q)).slice(0, 8);
  }, [faqs, q]);

  const openItem = (catId: string, faqId: number) => {
    router.push(`/c/${catId}?open=${faqId}`);
    setQuery('');
  };

  return (
    <div>
      <div className="search-box">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9aa6ab" strokeWidth={2.2} strokeLinecap="round">
          <circle cx={11} cy={11} r={7} />
          <line x1={20} y1={20} x2={16.5} y2={16.5} />
        </svg>
        <input
          className="search-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Nhập cụm từ tìm kiếm ở đây..."
        />
      </div>

      {q.length > 0 && (
        <div className="search-results fade-in">
          {results.map((r) => (
            <button key={r.id} className="search-result-row" onClick={() => openItem(r.category, r.id)}>
              <span className="search-result-question">{r.question}</span>
              <span className="search-result-cat">{getCategory(r.category).name}</span>
            </button>
          ))}
          {results.length === 0 && (
            <div className="search-empty">
              Không tìm thấy kết quả.
              {isAdmin && (
                <>
                  {' '}
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      openFaqModal('new');
                    }}
                  >
                    Tạo câu hỏi mới?
                  </a>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
