import { StreamableFile } from '@nestjs/common';
import { FileContent } from '../interface/file-content.interface';

export function toStreamableFile(
  { content, originalName, mimeType }: FileContent,
  disposition: 'attachment' | 'inline',
): StreamableFile {
  return new StreamableFile(content, {
    type: mimeType,
    length: content.length,
    // conservamos tildes eñes y espacios
    disposition: `${disposition}; filename*=UTF-8''${encodeURIComponent(originalName)}`,
  });
}
