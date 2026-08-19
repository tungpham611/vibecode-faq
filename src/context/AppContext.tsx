'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { Category, CategoryId, Faq, IconKind, User } from '@/lib/types';
import { findCategory, categoryExists } from '@/lib/categories';

// Phase 2/3: all reads/writes go through the API routes under src/app/api,
// backed by SQLite via Prisma. Server-side session cookie is the source of
// truth for auth — currentUser here is just a client-side mirror of it.

export type FaqModalState = null | 'new' | number;
export type CategoryModalState = null | 'new' | CategoryId;
export type AuthModalState = null | 'login';

type Result = { ok: true } | { ok: false; error: string };

interface AppState {
  faqs: Faq[];
  categories: Category[];
  users: User[];
  loading: boolean;

  faqModal: FaqModalState;
  faqModalDefaultCat: CategoryId;
  categoryModal: CategoryModalState;
  authModal: AuthModalState;
  usersOpen: boolean;
  chatOpen: boolean;
  toast: string;

  currentUser: User | null;
  isAdmin: boolean;

  getCategory: (id: string | null | undefined) => Category;
  isKnownCategory: (id: string) => boolean;

  createFaq: (input: { question: string; answer: string; category: CategoryId; pinned: boolean }) => Promise<{ ok: true; item: Faq } | { ok: false; error: string }>;
  updateFaq: (id: number, input: { question: string; answer: string; category: CategoryId; pinned: boolean }) => Promise<Result>;
  deleteFaq: (id: number) => Promise<void>;
  togglePinned: (id: number) => Promise<void>;

  openFaqModal: (state: FaqModalState, defaultCat?: CategoryId) => void;
  closeFaqModal: () => void;

  createCategory: (input: { name: string; desc: string; icon: IconKind }) => Promise<Result>;
  updateCategory: (id: CategoryId, input: { name: string; desc: string; icon: IconKind }) => Promise<Result>;
  deleteCategory: (id: CategoryId) => Promise<void>;
  openCategoryModal: (state: CategoryModalState) => void;
  closeCategoryModal: () => void;

  login: (phone: string, pass: string) => Promise<boolean>;
  logout: () => Promise<void>;
  openAuthModal: (state: AuthModalState) => void;
  closeAuthModal: () => void;

  createUser: (input: { name: string; phone: string; pass: string; role: 'admin' | 'user' }) => Promise<Result>;
  changePassword: (id: number, newPass: string) => Promise<void>;
  toggleUserRole: (id: number) => Promise<void>;
  deleteUser: (id: number) => Promise<void>;
  openUsers: () => void;
  closeUsers: () => void;

  toggleChat: () => void;

  showToast: (msg: string) => void;
}

const AppContext = createContext<AppState | null>(null);

async function apiFetch<T = unknown>(url: string, init?: RequestInit): Promise<{ ok: boolean; status: number; data: T | null }> {
  const res = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
  });
  const data = (await res.json().catch(() => null)) as T | null;
  return { ok: res.ok, status: res.status, data };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const [faqModal, setFaqModal] = useState<FaqModalState>(null);
  const [faqModalDefaultCat, setFaqModalDefaultCat] = useState<CategoryId>('about');
  const [categoryModal, setCategoryModal] = useState<CategoryModalState>(null);
  const [authModal, setAuthModal] = useState<AuthModalState>(null);
  const [usersOpen, setUsersOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [toast, setToast] = useState('');
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const isAdmin = currentUser?.role === 'admin';

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2200);
  }, []);

  const refreshFaqs = useCallback(async () => {
    const { data } = await apiFetch<Faq[]>('/api/faqs');
    if (data) setFaqs(data);
  }, []);

  const refreshCategories = useCallback(async () => {
    const { data } = await apiFetch<Category[]>('/api/categories');
    if (data) setCategories(data);
  }, []);

  const refreshUsers = useCallback(async () => {
    const { ok, data } = await apiFetch<User[]>('/api/users');
    if (ok && data) setUsers(data);
  }, []);

  useEffect(() => {
    (async () => {
      const [, , meRes] = await Promise.all([
        refreshFaqs(),
        refreshCategories(),
        apiFetch<{ user: User | null }>('/api/auth/me'),
      ]);
      if (meRes.data) setCurrentUser(meRes.data.user);
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getCategory = useCallback((id: string | null | undefined) => findCategory(categories, id), [categories]);
  const isKnownCategory = useCallback((id: string) => categoryExists(categories, id), [categories]);

  const createFaq: AppState['createFaq'] = useCallback(async (input) => {
    const { ok, data } = await apiFetch<Faq & { error?: string }>('/api/faqs', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    if (!ok || !data) return { ok: false, error: (data as { error?: string })?.error ?? 'Có lỗi xảy ra.' };
    setFaqs((prev) => [data, ...prev]);
    return { ok: true, item: data };
  }, []);

  const updateFaq: AppState['updateFaq'] = useCallback(async (id, input) => {
    const { ok, data } = await apiFetch<Faq & { error?: string }>(`/api/faqs/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
    if (!ok || !data) return { ok: false, error: (data as { error?: string })?.error ?? 'Có lỗi xảy ra.' };
    setFaqs((prev) => prev.map((f) => (f.id === id ? data : f)));
    return { ok: true };
  }, []);

  const deleteFaq: AppState['deleteFaq'] = useCallback(
    async (id) => {
      const { ok, data } = await apiFetch<{ error?: string }>(`/api/faqs/${id}`, { method: 'DELETE' });
      if (!ok) {
        showToast(data?.error ?? 'Không thể xoá câu hỏi.');
        return;
      }
      setFaqs((prev) => prev.filter((f) => f.id !== id));
      showToast('Đã xoá câu hỏi');
    },
    [showToast]
  );

  const togglePinned: AppState['togglePinned'] = useCallback(
    async (id) => {
      const item = faqs.find((f) => f.id === id);
      if (!item) return;
      const { ok, data } = await apiFetch<Faq & { error?: string }>(`/api/faqs/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ pinned: !item.pinned }),
      });
      if (!ok || !data) {
        showToast((data as { error?: string })?.error ?? 'Có lỗi xảy ra.');
        return;
      }
      setFaqs((prev) => prev.map((f) => (f.id === id ? data : f)));
      showToast(item.pinned ? 'Đã bỏ ghim câu hỏi' : 'Đã ghim câu hỏi');
    },
    [faqs, showToast]
  );

  const createCategory: AppState['createCategory'] = useCallback(async (input) => {
    const { ok, data } = await apiFetch<Category & { error?: string }>('/api/categories', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    if (!ok || !data) return { ok: false, error: (data as { error?: string })?.error ?? 'Có lỗi xảy ra.' };
    setCategories((prev) => [...prev, data]);
    return { ok: true };
  }, []);

  const updateCategory: AppState['updateCategory'] = useCallback(async (id, input) => {
    const { ok, data } = await apiFetch<Category & { error?: string }>(`/api/categories/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
    if (!ok || !data) return { ok: false, error: (data as { error?: string })?.error ?? 'Có lỗi xảy ra.' };
    setCategories((prev) => prev.map((c) => (c.id === id ? data : c)));
    return { ok: true };
  }, []);

  const deleteCategory: AppState['deleteCategory'] = useCallback(
    async (id) => {
      const { ok, data } = await apiFetch<{ error?: string }>(`/api/categories/${id}`, { method: 'DELETE' });
      if (!ok) {
        showToast(data?.error ?? 'Không thể xoá nhóm câu hỏi.');
        return;
      }
      setCategories((prev) => prev.filter((c) => c.id !== id));
      showToast('Đã xoá nhóm câu hỏi');
    },
    [showToast]
  );

  const login: AppState['login'] = useCallback(
    async (phone, pass) => {
      const { ok, data } = await apiFetch<{ user: User; error?: string }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ phone, password: pass }),
      });
      if (!ok || !data) return false;
      setCurrentUser(data.user);
      setAuthModal(null);
      showToast(`Chào mừng ${data.user.name}!`);
      return true;
    },
    [showToast]
  );

  const logout = useCallback(async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' });
    setCurrentUser(null);
    setUsersOpen(false);
    showToast('Đã đăng xuất');
  }, [showToast]);

  const createUser: AppState['createUser'] = useCallback(
    async (input) => {
      const { ok, data } = await apiFetch<{ error?: string }>('/api/users', {
        method: 'POST',
        body: JSON.stringify({ name: input.name, phone: input.phone, password: input.pass, role: input.role }),
      });
      if (!ok) return { ok: false, error: data?.error ?? 'Có lỗi xảy ra.' };
      showToast('Đã thêm user');
      await refreshUsers();
      return { ok: true };
    },
    [showToast, refreshUsers]
  );

  const changePassword: AppState['changePassword'] = useCallback(
    async (id, newPass) => {
      const { ok, data } = await apiFetch<{ error?: string }>(`/api/users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ password: newPass }),
      });
      if (!ok) {
        showToast(data?.error ?? 'Không thể đổi mật khẩu.');
        return;
      }
      showToast('Đã đổi mật khẩu');
    },
    [showToast]
  );

  const toggleUserRole: AppState['toggleUserRole'] = useCallback(
    async (id) => {
      const u = users.find((x) => x.id === id);
      if (!u) return;
      const nextRole = u.role === 'admin' ? 'user' : 'admin';
      const { ok, data } = await apiFetch<User & { error?: string }>(`/api/users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ role: nextRole }),
      });
      if (!ok || !data) {
        showToast((data as { error?: string })?.error ?? 'Không thể đổi vai trò.');
        return;
      }
      setUsers((prev) => prev.map((x) => (x.id === id ? data : x)));
      showToast(nextRole === 'admin' ? 'Đã cấp quyền Admin' : 'Đã hạ quyền về User');
    },
    [users, showToast]
  );

  const deleteUser: AppState['deleteUser'] = useCallback(
    async (id) => {
      const { ok, data } = await apiFetch<{ error?: string }>(`/api/users/${id}`, { method: 'DELETE' });
      if (!ok) {
        showToast(data?.error ?? 'Không thể xoá user.');
        return;
      }
      setUsers((prev) => prev.filter((u) => u.id !== id));
      showToast('Đã xoá user');
    },
    [showToast]
  );

  const value: AppState = {
    faqs,
    categories,
    users,
    loading,
    faqModal,
    faqModalDefaultCat,
    categoryModal,
    authModal,
    usersOpen,
    chatOpen,
    toast,
    currentUser,
    isAdmin,
    getCategory,
    isKnownCategory,
    createFaq,
    updateFaq,
    deleteFaq,
    togglePinned,
    openFaqModal: (state, defaultCat) => {
      if (defaultCat) setFaqModalDefaultCat(defaultCat);
      setFaqModal(state);
    },
    closeFaqModal: () => setFaqModal(null),
    createCategory,
    updateCategory,
    deleteCategory,
    openCategoryModal: setCategoryModal,
    closeCategoryModal: () => setCategoryModal(null),
    login,
    logout,
    openAuthModal: setAuthModal,
    closeAuthModal: () => setAuthModal(null),
    createUser,
    changePassword,
    toggleUserRole,
    deleteUser,
    openUsers: () => {
      setUsersOpen(true);
      refreshUsers();
    },
    closeUsers: () => setUsersOpen(false),
    toggleChat: () => setChatOpen((v) => !v),
    showToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
