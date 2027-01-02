'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';

export const WelcomeEmpty = () => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const openCreate = () => {
    startTransition(() => {
      router.push('/admin/clients/create');
    });
  };

  return (
    <div className="bg-white shadow rounded-lg p-6 sm:p-8">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">Добро пожаловать</h1>

      <ol className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <li className="rounded-lg border border-gray-200 p-4">
          <p className="text-sm font-semibold text-blue-600 mb-2">Шаг 1</p>
          <p className="text-base font-semibold text-gray-900 mb-1">Создайте объект</p>
          <p className="text-sm text-gray-600">
            Достаточно названия, контакты заказчика можно добавить позже.
          </p>
        </li>
        <li className="rounded-lg border border-gray-200 p-4">
          <p className="text-sm font-semibold text-blue-600 mb-2">Шаг 2</p>
          <p className="text-base font-semibold text-gray-900 mb-1">Соберите смету</p>
          <p className="text-sm text-gray-600">
            Импортируйте Excel или добавьте разделы вручную.
          </p>
        </li>
        <li className="rounded-lg border border-gray-200 p-4">
          <p className="text-sm font-semibold text-blue-600 mb-2">Шаг 3</p>
          <p className="text-base font-semibold text-gray-900 mb-1">Отправьте ссылку заказчику</p>
          <p className="text-sm text-gray-600">
            Он увидит смету, акты и «Сальдо» в своём кабинете.
          </p>
        </li>
      </ol>

      <button
        type="button"
        onClick={openCreate}
        disabled={isPending}
        className="px-6 py-2.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
      >
        {isPending ? 'Открытие...' : 'Создать первый объект'}
      </button>
    </div>
  );
};
