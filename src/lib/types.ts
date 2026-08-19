// Categories are admin-managed content (create/edit/delete), so ids are
// arbitrary generated strings rather than a fixed union.
export type CategoryId = string;

export type IconKind =
  | 'info'
  | 'cart'
  | 'atm'
  | 'refund'
  | 'hand'
  | 'user'
  | 'phone'
  | 'chart'
  | 'promo';

export interface Category {
  id: CategoryId;
  name: string;
  desc?: string;
  icon: IconKind;
  hidden?: boolean;
}

export interface Faq {
  id: number;
  category: CategoryId;
  question: string;
  answer: string;
  updated: string;
  pinned: boolean;
}

export type Role = 'admin' | 'user';

export interface User {
  id: number;
  name: string;
  phone: string;
  role: Role;
}

