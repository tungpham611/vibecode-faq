'use client';

import { useApp } from '@/context/AppContext';

// Avoids a flash of "empty" content while the initial faqs/categories/session
// fetch is in flight.
export default function AppGate({ children }: { children: React.ReactNode }) {
  const { loading } = useApp();
  if (loading) {
    return <div style={{ padding: '80px 24px', textAlign: 'center', color: 'var(--text-secondary-2)' }}>Đang tải…</div>;
  }
  return <>{children}</>;
}
