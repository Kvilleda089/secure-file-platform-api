import type { Request } from 'express';

export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  areaId: string | null;
  role: { code: string; hierarchyLevel: number };
  managedAreaIds: string[];
}

export interface AuthRequest extends Request {
  user?: AuthUser;
}
