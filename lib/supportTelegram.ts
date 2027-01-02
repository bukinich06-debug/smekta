export const getSupportTelegramUrl = (): string | null => {
  const raw = process.env.NEXT_PUBLIC_SUPPORT_TELEGRAM?.trim();
  if (!raw) return null;

  if (/^https?:\/\//i.test(raw)) return raw;
  if (raw.startsWith('t.me/')) return `https://${raw}`;
  if (raw.startsWith('@')) return `https://t.me/${raw.slice(1)}`;
  return `https://t.me/${raw}`;
};
