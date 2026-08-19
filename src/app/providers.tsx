'use client';

import { AppProvider } from '@/context/AppContext';
import AppGate from '@/components/AppGate';
import Header from '@/components/Header';
import ContactWidget from '@/components/ContactWidget';
import Toast from '@/components/Toast';
import AuthModal from '@/components/AuthModal';
import UsersModal from '@/components/UsersModal';
import FaqModal from '@/components/FaqModal';
import CategoryModal from '@/components/CategoryModal';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <Header />
      <AppGate>{children}</AppGate>
      <ContactWidget />
      <Toast />
      <AuthModal />
      <UsersModal />
      <FaqModal />
      <CategoryModal />
    </AppProvider>
  );
}
