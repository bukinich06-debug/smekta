'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { LogoutOverlay } from '@/components/auth/logout-overlay';
import { SupportTelegramLink } from '@/components/shared/support-telegram-link';
import { useAdminNav } from '../hooks/useAdminNav';

interface IAdminLayoutProps {
  children: ReactNode;
  userName: string;
  onLogout: () => void;
  logoutError?: string;
  isLoggingOut?: boolean;
}

export const AdminLayout = ({
  children,
  userName,
  onLogout,
  logoutError,
  isLoggingOut,
}: IAdminLayoutProps) => {
  const { items, isActive } = useAdminNav();

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      {isLoggingOut && <LogoutOverlay />}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between gap-2 h-16 min-w-0">
            <div className="flex min-w-0">
              <div className="flex-shrink-0 flex items-center">
                <span className="text-xl font-semibold text-gray-900">Смета</span>
              </div>
              <div className="hidden sm:ml-8 sm:flex sm:space-x-8">
                {items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                      isActive(item.href)
                        ? 'border-blue-500 text-gray-900'
                        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-4 min-w-0 shrink">
              <SupportTelegramLink className="hidden sm:inline text-sm text-gray-500 hover:text-blue-600" />
              <span className="text-sm text-gray-700 truncate max-w-[40vw] sm:max-w-none">{userName}</span>
              <div className="flex flex-col items-end shrink-0">
                <button
                  onClick={onLogout}
                  disabled={isLoggingOut}
                  className="text-sm text-gray-500 hover:text-gray-700 disabled:opacity-50"
                >
                  {isLoggingOut ? 'Выход...' : 'Выйти'}
                </button>
                {logoutError && (
                  <p className="text-xs text-red-600 max-w-[12rem] sm:max-w-none text-right leading-tight">
                    {logoutError}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="sm:hidden bg-white border-b border-gray-200">
        <div className="px-2 pt-2 pb-3 space-y-1">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`block px-3 py-2 rounded-md text-base font-medium ${
                isActive(item.href)
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              {item.label}
            </Link>
          ))}
          <div className="px-3 py-2">
            <SupportTelegramLink />
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 w-full min-w-0">{children}</main>
    </div>
  );
};
