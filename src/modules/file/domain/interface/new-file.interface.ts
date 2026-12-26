import { UploadFileDto } from '../dtos/upload-file.dto';

export interface NewFile extends UploadFileDto {
  mimeType: string;
  storageKey: string;
}
