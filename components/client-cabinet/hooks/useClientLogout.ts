'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/authClient';

export const useClientLogout = () => {
  const router = useRouter();
  const [logoutError, setLogoutError] = useState('');
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLogoutError('');
    setIsLoggingOut(true);

    try {
      const { error } = await authClient.signOut();
      if (error) {
        setLogoutError('Не удалось выйти. Попробуйте ещё раз');
        setIsLoggingOut(false);
        return;
      }

      router.push('/login');
      router.refresh();
    } catch {
      setLogoutError('Не удалось выйти. Попробуйте ещё раз');
      setIsLoggingOut(false);
    }
  };

  return { handleLogout, logoutError, isLoggingOut };
};
