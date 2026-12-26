import { extname } from 'node:path';

export const MAX_FILE_SIZE = 20 * 1024 * 1024;

const OOXML = 'application/vnd.openxmlformats-officedocument';

const startsWith = (content: Buffer, hex: string): boolean =>
  content.subarray(0, hex.length / 2).equals(Buffer.from(hex, 'hex'));

const isOffice = (content: Buffer, entry: string): boolean =>
  startsWith(content, '504b0304') &&
  content.includes('[Content_Types].xml') &&
  content.includes(entry);

// Definimos los tipos permitidos
const ALLOWED_TYPES = [
  {
    mime: 'application/pdf',
    extensions: ['.pdf'],
    matches: (c: Buffer) => startsWith(c, '255044462d'),
  },
  {
    mime: 'image/png',
    extensions: ['.png'],
    matches: (c: Buffer) => startsWith(c, '89504e470d0a1a0a'),
  },
  {
    mime: 'image/jpeg',
    extensions: ['.jpg', '.jpeg'],
    matches: (c: Buffer) => startsWith(c, 'ffd8ff'),
  },
  {
    mime: `${OOXML}.wordprocessingml.document`,
    extensions: ['.docx'],
    matches: (c: Buffer) => isOffice(c, 'word/document.xml'),
  },
  {
    mime: `${OOXML}.spreadsheetml.sheet`,
    extensions: ['.xlsx'],
    matches: (c: Buffer) => isOffice(c, 'xl/workbook.xml'),
  },
];

// Devolvemos el tipo real si el contenido y la extesión coinciden
export function detectMimeType(
  content: Buffer,
  fileName: string,
): string | null {
  const extension = extname(fileName).toLowerCase();
  const type = ALLOWED_TYPES.find(
    (t) => t.extensions.includes(extension) && t.matches(content),
  );
  return type?.mime ?? null;
}
