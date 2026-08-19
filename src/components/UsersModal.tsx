'use client';

import { useState } from 'react';
import { useApp } from '@/context/AppContext';

export default function UsersModal() {
  const { usersOpen, closeUsers, users, currentUser, toggleUserRole, deleteUser, createUser, changePassword } = useApp();
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [pass, setPass] = useState('');
  const [role, setRole] = useState<'admin' | 'user'>('user');
  const [error, setError] = useState('');
  const [changingId, setChangingId] = useState<number | null>(null);
  const [newPass, setNewPass] = useState('');

  if (!usersOpen) return null;

  const resetForm = () => {
    setName('');
    setPhone('');
    setPass('');
    setRole('user');
    setError('');
  };

  const submitAdd = async () => {
    const result = await createUser({ name, phone, pass, role });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    resetForm();
    setShowAddForm(false);
  };

  const submitChangePassword = async () => {
    if (changingId === null || !newPass.trim()) return;
    await changePassword(changingId, newPass.trim());
    setChangingId(null);
    setNewPass('');
  };

  return (
    <div className="modal-overlay modal-overlay--users">
      <div className="modal-card modal-card--users fade-in">
        <div className="modal-head">
          <h2 className="modal-title">Quản lý user</h2>
          <button className="icon-close-btn" onClick={closeUsers}>
            ×
          </button>
        </div>

        <div className="users-grid">
          <div className="users-grid-head">Họ tên</div>
          <div className="users-grid-head">SĐT</div>
          <div className="users-grid-head">Vai trò</div>
          <div className="users-grid-head">Thao tác</div>

          {users.map((u) => {
            const self = currentUser?.id === u.id;
            const admin = u.role === 'admin';
            return (
              <div key={u.id} style={{ display: 'contents' }}>
                <div className="users-name">
                  {u.name}
                  {self ? ' (bạn)' : ''}
                </div>
                <div className="users-phone">{u.phone}</div>
                <div>
                  <span className={`users-role-badge ${admin ? 'users-role-badge--admin' : 'users-role-badge--user'}`}>
                    {admin ? 'Admin' : 'User'}
                  </span>
                </div>
                <div className="users-actions">
                  <button
                    className="btn-small-teal"
                    onClick={() => {
                      setChangingId(changingId === u.id ? null : u.id);
                      setNewPass('');
                    }}
                  >
                    Đổi mật khẩu
                  </button>
                  {!self && (
                    <>
                      <button className="btn-small-teal" onClick={() => toggleUserRole(u.id)}>
                        {admin ? 'Hạ quyền' : 'Cấp Admin'}
                      </button>
                      <button className="btn-small-danger" onClick={() => deleteUser(u.id)}>
                        Xoá
                      </button>
                    </>
                  )}
                </div>
                {changingId === u.id && (
                  <div style={{ gridColumn: '1 / -1' }}>
                    <div className="inline-form fade-in" style={{ marginTop: 4, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      <input
                        className="field-input"
                        style={{ marginBottom: 0, flex: 1, minWidth: 160 }}
                        type="password"
                        autoFocus
                        value={newPass}
                        onChange={(e) => setNewPass(e.target.value)}
                        placeholder={`Mật khẩu mới cho ${u.name}`}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') submitChangePassword();
                        }}
                      />
                      <button className="btn-modal-cancel" onClick={() => setChangingId(null)}>
                        Huỷ
                      </button>
                      <button className="btn-modal-save" onClick={submitChangePassword}>
                        Lưu
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {!showAddForm && (
          <a
            href="#"
            className="pinned-add-link"
            onClick={(e) => {
              e.preventDefault();
              resetForm();
              setShowAddForm(true);
            }}
          >
            + Thêm user
          </a>
        )}

        {showAddForm && (
          <div className="add-user-form fade-in">
            <input className="field-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Họ tên" />
            <input className="field-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Số điện thoại" />
            <input
              className="field-input"
              type="password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              placeholder="Mật khẩu"
            />
            <div className="category-pills" style={{ marginBottom: 16 }}>
              <button
                className={`category-pill ${role === 'user' ? 'category-pill--active' : ''}`}
                onClick={() => setRole('user')}
              >
                User
              </button>
              <button
                className={`category-pill ${role === 'admin' ? 'category-pill--active' : ''}`}
                onClick={() => setRole('admin')}
              >
                Admin
              </button>
            </div>
            {error && <div className="form-error">{error}</div>}
            <div className="modal-actions">
              <button
                className="btn-modal-cancel"
                onClick={() => {
                  resetForm();
                  setShowAddForm(false);
                }}
              >
                Huỷ
              </button>
              <button className="btn-modal-save" onClick={submitAdd}>
                Thêm user
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
