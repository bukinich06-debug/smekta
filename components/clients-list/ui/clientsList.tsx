'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { IClientListItem } from '@/domain/clients';
import { ClientsFilters } from './clientsFilters';
import { ClientsTable } from './clientsTable';
import { WelcomeEmpty } from './welcomeEmpty';

interface IClientsListProps {
  items: IClientListItem[];
}

export const ClientsList = ({ items }: IClientsListProps) => {
  const searchParams = useSearchParams();
  const hasFilters = Boolean(searchParams.get('search') || searchParams.get('status'));
  const isWelcome = items.length === 0 && !hasFilters;

  if (isWelcome) return <WelcomeEmpty />;

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Заказчики</h1>
        <Link
          href="/admin/clients/create"
          className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Создать заказчика
        </Link>
      </div>

      <ClientsFilters />
      <ClientsTable items={items} hasFilters={hasFilters} />
    </div>
  );
};
