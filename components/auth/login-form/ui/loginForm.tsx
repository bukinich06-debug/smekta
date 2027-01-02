'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { SupportTelegramLink } from '@/components/shared/support-telegram-link';
import { getSupportTelegramUrl } from '@/lib/supportTelegram';
import { useLoginForm } from '../hooks/useLoginForm';

export const LoginForm = () => {
  const searchParams = useSearchParams();
  const callback = searchParams.get('callback');
  const registerHref = callback ? `/register?callback=${encodeURIComponent(callback)}` : '/register';
  const supportUrl = getSupportTelegramUrl();
  const [showForgotHint, setShowForgotHint] = useState(false);

  const {
    email,
    setEmail,
    password,
    setPassword,
    error,
    isLoading,
    handleSubmit,
  } = useLoginForm();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-bold text-gray-900">
            Вход
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Нет аккаунта?{' '}
            <Link href={registerHref} className="font-medium text-blue-600 hover:text-blue-500">
              Зарегистрироваться
            </Link>
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="rounded-md bg-red-50 p-4">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}
          <div className="rounded-md shadow-sm space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="appearance-none rounded-lg relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                placeholder="ivan@example.com"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Пароль
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="appearance-none rounded-lg relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                placeholder="Ваш пароль"
              />
              <button
                type="button"
                onClick={() => setShowForgotHint((open) => !open)}
                className="mt-2 text-sm text-blue-600 hover:text-blue-500"
              >
                Забыли пароль?
              </button>
              {showForgotHint && (
                <div className="mt-2 rounded-md bg-blue-50 border border-blue-100 px-3 py-2 text-sm text-blue-900">
                  {supportUrl ? (
                    <div className="space-y-2">
                      <p>Напишите в поддержку в Telegram — поможем восстановить доступ.</p>
                      <a
                        href={supportUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                      >
                        Открыть Telegram
                      </a>
                    </div>
                  ) : (
                    <p>Обратитесь к администратору сервиса, чтобы сбросить пароль.</p>
                  )}
                </div>
              )}
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Вход...' : 'Войти'}
            </button>
          </div>
        </form>

        <div className="text-center">
          <SupportTelegramLink />
        </div>
      </div>
    </div>
  );
};
