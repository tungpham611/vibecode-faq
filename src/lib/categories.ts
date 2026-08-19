import type { Category, IconKind } from './types';

// Seed data for first run only. Once the app starts, categories are
// admin-managed (create/edit/delete) and live in AppContext state.
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'about', name: 'Về AFTEE', desc: 'Thông tin chung - Giới thiệu về AFTEE', icon: 'info' },
  { id: 'order', name: 'Đơn hàng / Đặt hàng', icon: 'cart' },
  { id: 'bill', name: 'Hoá đơn / Thanh toán', icon: 'atm' },
  { id: 'refund', name: 'Huỷ đơn / Hoàn tiền', icon: 'refund' },
  { id: 'bnpl', name: 'Trả sau / Trả góp (Thanh toán nhiều lần)', icon: 'hand' },
  { id: 'account', name: 'Quản lý tài khoản', icon: 'user' },
  { id: 'app', name: 'Tổng quan về App', icon: 'phone' },
  { id: 'limit', name: 'Hạn mức mua sắm / Xác thực', icon: 'chart' },
  { id: 'promo', name: 'Khuyến mãi', icon: 'promo' },
  { id: 'notice', name: 'Thông báo mới', icon: 'info', hidden: true },
];

export const ICON_KINDS: IconKind[] = ['info', 'cart', 'atm', 'refund', 'hand', 'user', 'phone', 'chart', 'promo'];

export function findCategory(list: Category[], id: string | null | undefined): Category {
  return list.find((c) => c.id === id) ?? { id: 'about', name: 'Về AFTEE', icon: 'info' };
}

export function categoryExists(list: Category[], id: string): boolean {
  return list.some((c) => c.id === id);
}
