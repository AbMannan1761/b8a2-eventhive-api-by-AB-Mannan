import { AppError } from './AppError';

export const parsePositiveIntId = (rawId: string | string[] | undefined, label = 'id'): number => {
  const value = Array.isArray(rawId) ? rawId[0] : rawId;
  if (!value || !/^\d+$/.test(value)) {
    throw new AppError(400, `Invalid ${label}`, [
      { field: label, message: `${label} must be a positive integer` },
    ]);
  }
  const num = Number(value);
  if (!Number.isSafeInteger(num) || num <= 0) {
    throw new AppError(400, `Invalid ${label}`, [
      { field: label, message: `${label} must be a positive integer` },
    ]);
  }
  return num;
};
