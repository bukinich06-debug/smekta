'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { authClient } from '@/lib/authClient';
import { getAuthErrorMessage } from '@/components/auth/helpers/getAuthErrorMessage';

type TRegisterRole = 'ADMIN' | 'CLIENT';

const LOCAL_ORIGIN = 'http://local';

const isValidCallback = (url: string): boolean => {
  if (!url.startsWith('/') || url.startsWith('//')) return false;
  try {
    const parsed = new URL(url, LOCAL_ORIGIN);
    return parsed.origin === LOCAL_ORIGIN && parsed.pathname.startsWith('/');
  } catch {
    return false;
  }
};

const isInviteCallback = (url: string | null): boolean => {
  if (!url || !isValidCallback(url)) return false;
  try {
    const parsed = new URL(url, LOCAL_ORIGIN);
    return parsed.pathname.startsWith('/invite/');
  } catch {
    return false;
  }
};

export const useRegisterForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callback = searchParams.get('callback');
  const isInviteFlow = isInviteCallback(callback);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<TRegisterRole | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const selectedRole: TRegisterRole | null = isInviteFlow ? 'CLIENT' : role;
    if (!selectedRole) {
      setError('Выберите, кто вы — прораб или заказчик');
      return;
    }

    setIsLoading(true);

    try {
      const { error: authError } = await authClient.signUp.email({
        email,
        password,
        name,
        role: selectedRole,
      });

      if (authError) {
        setError(getAuthErrorMessage(authError, 'Ошибка при регистрации'));
        setIsLoading(false);
        return;
      }

      const redirectUrl = callback && isValidCallback(callback) ? callback : '/';
      router.push(redirectUrl);
    } catch {
      setError('Не удалось связаться с сервером. Попробуйте ещё раз');
      setIsLoading(false);
    }
  };

  return {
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
  };
};
