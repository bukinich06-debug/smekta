'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useRegisterForm } from '../hooks/useRegisterForm';

export const RegisterForm = () => {
  const searchParams = useSearchParams();
  const callback = searchParams.get('callback');
  const loginHref = callback ? `/login?callback=${encodeURIComponent(callback)}` : '/login';

  const {
    name,
    setName,
    email,
    setEmail,
    password,
    setPassword,
    role,
    setRole,
    isInviteFlow,
    error,
    isLoading,
    handleSubmit,
  } = useRegisterForm();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-bold text-gray-900">
            Регистрация
          </h2>
          {isInviteFlow && (
            <p className="mt-2 text-center text-sm text-blue-700 bg-blue-50 rounded-md px-3 py-2">
              Регистрация заказчика по приглашению
            </p>
          )}
          <p className="mt-2 text-center text-sm text-gray-600">
            Уже есть аккаунт?{' '}
            <Link href={loginHref} className="font-medium text-blue-600 hover:text-blue-500">
              Войти
            </Link>
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="rounded-md bg-red-50 p-4">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {!isInviteFlow && (
            <fieldset>
              <legend className="block text-sm font-medium text-gray-700 mb-2">
                Кто вы?
              </legend>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Роль">
                <button
                  type="button"
                  role="radio"
                  aria-checked={role === 'ADMIN'}
                  aria-pressed={role === 'ADMIN'}
                  onClick={() => setRole('ADMIN')}
                  className={`text-left rounded-lg border px-4 py-3 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    role === 'ADMIN'
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-300 bg-white hover:border-blue-300'
                  }`}
                >
                  <span className="block text-sm font-semibold text-gray-900">
                    Я прораб / строитель
                  </span>
                  <span className="mt-1 block text-xs text-gray-600">
                    Веду сметы, акты, финансы и объекты
                  </span>
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={role === 'CLIENT'}
                  aria-pressed={role === 'CLIENT'}
                  onClick={() => setRole('CLIENT')}
                  className={`text-left rounded-lg border px-4 py-3 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    role === 'CLIENT'
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-300 bg-white hover:border-blue-300'
                  }`}
                >
                  <span className="block text-sm font-semibold text-gray-900">
                    Я заказчик
                  </span>
                  <span className="mt-1 block text-xs text-gray-600">
                    Мне делают ремонт, смотрю смету и отчёты
                  </span>
                </button>
              </div>
            </fieldset>
          )}

          <div className="rounded-md shadow-sm space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                Полное имя
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="appearance-none rounded-lg relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                placeholder="Иван Иванов"
              />
            </div>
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
                placeholder="Минимум 8 символов"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Регистрация...' : 'Зарегистрироваться'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
