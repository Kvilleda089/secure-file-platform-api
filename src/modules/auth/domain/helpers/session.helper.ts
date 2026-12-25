import { createHash, randomBytes } from 'node:crypto';
import type { CookieOptions } from 'express';

export const SESSION_COOKIE = 'sfp_session';
export const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
export const LOCK_WINDOW_MS = 30 * 60 * 1000;
export const MAX_FAILED_ATTEMPTS = 5;

export const cookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
};

export const createToken = (): string => randomBytes(32).toString('hex');

export const hashToken = (token: string): string =>
  createHash('sha256').update(token).digest('hex');
