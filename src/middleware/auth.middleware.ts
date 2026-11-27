import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { JwtUserPayload, UserRole } from '../types/express';
import { AppError } from '../utils/AppError';

const extractToken = (authHeader?: string): string | null => {
  if (!authHeader) return null;
  const trimmed = authHeader.trim();
  if (!trimmed) return null;

  if (trimmed.toLowerCase().startsWith('bearer ')) {
    const token = trimmed.slice(7).trim();
    return token || null;
  }

  // Reject headers with other schemes like "Basic xxx"
  if (trimmed.includes(' ')) {
    return null;
  }

  return trimmed;
};

export const authenticate = (req: Request, _res: Response, next: NextFunction): void => {
  const token = extractToken(req.headers.authorization);
  if (!token) {
    throw new AppError(401, 'Unauthorized: Missing or invalid authorization token');
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtUserPayload;
    if (
      typeof decoded !== 'object' ||
      decoded === null ||
      typeof decoded.id !== 'number' ||
      (decoded.role !== 'attendee' && decoded.role !== 'organizer')
    ) {
      throw new AppError(401, 'Unauthorized: Invalid token payload');
    }

    req.user = {
      id: decoded.id,
      role: decoded.role,
    };
    next();
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }
    throw new AppError(401, 'Unauthorized: Invalid or expired token');
  }
};

export const authorize = (...allowedRoles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new AppError(401, 'Unauthorized: Authentication required');
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new AppError(403, 'Forbidden: You do not have permission to perform this action');
    }

    next();
  };
};
