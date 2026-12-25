import { Prisma } from 'src/generated/prisma/client';

export const userSelect = {
  id: true,
  firstName: true,
  lastName: true,
  username: true,
  email: true,
  isActive: true,
  createdAt: true,
  role: { select: { id: true, code: true, name: true } },
  area: { select: { id: true, name: true } },
  managedAreas: { select: { area: { select: { id: true, name: true } } } },
} satisfies Prisma.UserSelect;

export type UserResponse = Prisma.UserGetPayload<{ select: typeof userSelect }>;
