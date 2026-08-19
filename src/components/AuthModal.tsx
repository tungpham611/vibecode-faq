'use client';

import { useState } from 'react';
import { useApp } from '@/context/AppContext';

export default function AuthModal() {
  const { authModal, closeAuthModal, login } = useApp();
  const [phone, setPhone] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (authModal === null) return null;

  const reset = () => {
    setPhone('');
    setPass('');
    setError('');
  };

  const submit = async () => {
    setSubmitting(true);
    const ok = await login(phone, pass);
    setSubmitting(false);
    if (!ok) {
      setError('Sai số điện thoại hoặc mật khẩu.');
      return;
    }
    reset();
  };

  return (
    <div className="modal-overlay modal-overlay--auth">
      <div className="modal-card modal-card--auth fade-in">
        <div className="modal-head">
          <h2 className="modal-title">Đăng nhập</h2>
          <button
            className="icon-close-btn"
            onClick={() => {
              closeAuthModal();
              reset();
            }}
          >
            ×
          </button>
        </div>

        <label className="field-label">Số điện thoại</label>
        <input className="field-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0901 234 567" />

        <label className="field-label">Mật khẩu</label>
        <input
          className="field-input"
          type="password"
          value={pass}
          onChange={(e) => setPass(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') submit();
          }}
          placeholder="••••••••"
        />

        {error && <div className="form-error">{error}</div>}

        <button className="auth-submit" onClick={submit} disabled={submitting}>
          {submitting ? 'Đang đăng nhập…' : 'Đăng nhập'}
        </button>

        <div className="auth-demo-hint">
          Tài khoản admin demo: SĐT <b>admin</b> / mật khẩu <b>admin123</b>
        </div>
      </div>
    </div>
  );
}
