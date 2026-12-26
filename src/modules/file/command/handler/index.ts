import { DeleteFileHandler } from './delete-file.command.handler';
import { UploadFileHandler } from './upload-file.command.handler';

export const FileCommandHandlers = [UploadFileHandler, DeleteFileHandler];
