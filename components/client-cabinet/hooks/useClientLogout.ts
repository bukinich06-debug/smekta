'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/authClient';

export const useClientLogout = () => {
  const router = useRouter();
  const [logoutError, setLogoutError] = useState('');

  const handleLogout = async () => {
    setLogoutError('');

    try {
      const { error } = await authClient.signOut();
      if (error) {
        setLogoutError('Не удалось выйти. Попробуйте ещё раз');
        return;
      }

      router.push('/login');
      router.refresh();
    } catch {
      setLogoutError('Не удалось выйти. Попробуйте ещё раз');
    }
  };

  return { handleLogout, logoutError };
};
