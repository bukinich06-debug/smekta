import type { ICreateClientInput, IUpdateClientCardInput } from './types';

const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const isValidCurrency = (value: unknown) => value === 'BYN' || value === 'USD' || value === 'RUB';

export const validateCreateClient = (input: ICreateClientInput): string[] => {
  const errors: string[] = [];
  const projectName = input.projectName?.trim() || '';
  const fullName = input.fullName?.trim() || projectName;
  const phone = input.phone?.trim() || '';
  const email = input.email?.trim() || '';
  const address = input.address?.trim() || '';

  if (projectName.length < 2) errors.push('Название проекта должно содержать минимум 2 символа');

  if (fullName.length < 2) errors.push('ФИО должно содержать минимум 2 символа');

  if (!isValidCurrency(input.currency)) errors.push('Выберите валюту проекта');

  if (phone && phone.length < 10) errors.push('Телефон должен содержать минимум 10 символов');

  if (email && !isValidEmail(email)) errors.push('Некорректный e-mail');

  if (address && address.length < 5) errors.push('Адрес объекта должен содержать минимум 5 символов');

  return errors;
};

export const validateUpdateClientCard = (input: IUpdateClientCardInput): string[] => {
  const errors: string[] = [];
  const phone = input.phone?.trim() || '';
  const email = input.email?.trim() || '';
  const address = input.address?.trim() || '';

  if (!input.fullName || input.fullName.trim().length < 2)
    errors.push('ФИО должно содержать минимум 2 символа');

  if (!isValidCurrency(input.currency)) errors.push('Выберите валюту проекта');

  if (phone && phone.length < 10) errors.push('Телефон должен содержать минимум 10 символов');

  if (email && !isValidEmail(email)) errors.push('Некорректный e-mail');

  if (address && address.length < 5) errors.push('Адрес объекта должен содержать минимум 5 символов');

  if (!input.projectName || input.projectName.trim().length < 2)
    errors.push('Название проекта должно содержать минимум 2 символа');

  if (!input.managerId || input.managerId <= 0)
    errors.push('Необходимо выбрать ответственного администратора');

  return errors;
};
