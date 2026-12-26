import { detectMimeType } from '../helpers/file-type.helper';

const fromHex = (hex: string) => Buffer.from(hex, 'hex');

const office = (entry: string) =>
  Buffer.concat([
    fromHex('504b0304'),
    Buffer.from(`[Content_Types].xml ${entry}`),
  ]);

describe('detectMimeType', () => {
  it.each([
    ['a.pdf', Buffer.from('%PDF-1.7'), 'application/pdf'],
    ['a.PNG', fromHex('89504e470d0a1a0a'), 'image/png'],
    ['a.jpeg', fromHex('ffd8ffe0'), 'image/jpeg'],
  ])('acepta %s', (name, content, mime) => {
    expect(detectMimeType(content, name)).toBe(mime);
  });

  it.each([
    ['a.docx', 'word/document.xml', 'wordprocessingml.document'],
    ['a.xlsx', 'xl/workbook.xml', 'spreadsheetml.sheet'],
  ])('acepta %s', (name, entry, mime) => {
    expect(detectMimeType(office(entry), name)).toContain(mime);
  });

  it.each([
    ['un ejecutable renombrado a PDF', 'a.pdf', Buffer.from('MZ')],
    ['un PDF con extensión de imagen', 'a.png', Buffer.from('%PDF-1.7')],
    ['un ZIP renombrado a DOCX', 'a.docx', fromHex('504b0304')],
    ['una extensión no permitida', 'a.exe', Buffer.from('%PDF-1.7')],
    ['un archivo vacío', 'a.pdf', Buffer.alloc(0)],
  ])('rechaza %s', (_case, name, content) => {
    expect(detectMimeType(content, name)).toBeNull();
  });
});
