'use client';

import { getSupportTelegramUrl } from '@/lib/supportTelegram';

interface ISupportTelegramLinkProps {
  className?: string;
}

export const SupportTelegramLink = ({ className = '' }: ISupportTelegramLinkProps) => {
  const url = getSupportTelegramUrl();
  if (!url) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={
        className ||
        'text-sm text-gray-500 hover:text-blue-600 underline-offset-2 hover:underline'
      }
    >
      Поддержка в Telegram
    </a>
  );
};
