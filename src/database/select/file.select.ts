import { Prisma } from 'src/generated/prisma/client';

export const fileSelect = {
  id: true,
  originalName: true,
  mimeType: true,
  sizeBytes: true,
  createdAt: true,
  area: { select: { id: true, name: true } },
  uploadedBy: { select: { id: true, firstName: true, lastName: true } },
} satisfies Prisma.FileSelect;

export type FileResponse = Prisma.FileGetPayload<{ select: typeof fileSelect }>;
