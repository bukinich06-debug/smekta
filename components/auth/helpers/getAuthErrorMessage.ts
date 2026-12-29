interface IAuthErrorLike {
  code?: string | null;
  message?: string | null;
  status?: number | null;
}

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: 'Неверный email или пароль',
  USER_ALREADY_EXISTS: 'Пользователь с таким email уже зарегистрирован',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'Пользователь с таким email уже зарегистрирован',
  INVALID_EMAIL: 'Некорректный формат email',
  VALIDATION_ERROR: 'Некорректный формат email',
  PASSWORD_TOO_SHORT: 'Пароль слишком короткий (минимум 8 символов)',
  PASSWORD_TOO_LONG: 'Пароль слишком длинный',
  EMAIL_NOT_VERIFIED: 'Email не подтверждён',
  TOO_MANY_REQUESTS: 'Слишком много попыток. Попробуйте позже',
};

export const getAuthErrorMessage = (error: unknown, fallback: string): string => {
  if (!error || typeof error !== 'object') return fallback;

  const authError = error as IAuthErrorLike;
  const code = authError.code;
  if (code && AUTH_ERROR_MESSAGES[code]) return AUTH_ERROR_MESSAGES[code];

  if (authError.status === 429) return 'Слишком много попыток. Попробуйте позже';
  if (typeof authError.status === 'number' && authError.status >= 500)
    return 'Ошибка сервера. Попробуйте позже';

  return fallback;
};
