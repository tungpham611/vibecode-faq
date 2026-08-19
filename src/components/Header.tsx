'use client';

import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';

export default function Header() {
  const router = useRouter();
  const { currentUser, isAdmin, openAuthModal, openUsers, logout } = useApp();

  return (
    <header className="header">
      <button className="header-brand" onClick={() => router.push('/')}>
        <div className="header-logo">&gt;|</div>
        <div className="header-title">AFTEE Trả sau | Trung tâm CSKH</div>
      </button>

      <div className="header-right">
        {!currentUser && (
          <button className="btn btn-outline" onClick={() => openAuthModal('login')}>
            ĐĂNG NHẬP
          </button>
        )}
        {currentUser && (
          <>
            <div className="header-greeting">
              Xin chào, <b>{currentUser.name}</b>{' '}
              <span className={`role-badge ${isAdmin ? 'role-badge--admin' : 'role-badge--user'}`}>
                {isAdmin ? 'Admin' : 'User'}
              </span>
            </div>
            {isAdmin && (
              <button className="btn-outline-teal" onClick={openUsers}>
                QUẢN LÝ USER
              </button>
            )}
            <button className="btn-outline-muted" onClick={logout}>
              ĐĂNG XUẤT
            </button>
          </>
        )}
      </div>
    </header>
  );
}
