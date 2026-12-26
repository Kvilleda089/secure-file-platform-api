import { BadRequestException, Logger } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { createHash, randomUUID } from 'node:crypto';
import { ResponseDto } from 'src/common/dto';
import { handleError } from 'src/database/helpers/handle-error';
import { PrismaService } from 'src/database/prisma.service';
import { FileResponse, fileSelect } from 'src/database/select/file.select';
import { StorageService } from 'src/storage/storage.service';
import { UploadFileDto } from '../../domain/dtos/upload-file.dto';
import { detectMimeType } from '../../domain/helpers/file-type.helper';
import { UploadFileCommand } from '../impl/upload-file.command';
import { NewFile } from '../../domain/interface/new-file.interface';

@CommandHandler(UploadFileCommand)
export class UploadFileHandler implements ICommandHandler<UploadFileCommand> {
  private readonly logger = new Logger(UploadFileHandler.name);

  constructor(
    private readonly prismaService: PrismaService,
    private readonly storageService: StorageService,
  ) {}

  async execute(
    command: UploadFileCommand,
  ): Promise<ResponseDto<FileResponse>> {
    try {
      const mimeType = this.validateFile(command.data);
      const file = await this.storeFile(command, mimeType);

      this.logger.log(`Archivo ${file.id} cargado por ${command.user.id}`);
      return {
        statusCode: 201,
        message: 'Archivo cargado correctamente',
        data: file,
      };
    } catch (error) {
      this.logger.error(`Error al cargar archivo: ${error}`);
      handleError(error, this.logger, 'Error al cargar el archivo');
    }
  }

  //se valida el tipo de archivo
  private validateFile({ content, originalName }: UploadFileDto): string {
    const mimeType = detectMimeType(content, originalName);

    if (!mimeType) {
      throw new BadRequestException(
        'Archivo no permitido. Usa PDF, PNG, JPG, DOCX o XLSX',
      );
    }

    return mimeType;
  }
  /** Se guarda en disco y en la base si la base falla, borra el archivo. */
  private async storeFile(
    command: UploadFileCommand,
    mimeType: string,
  ): Promise<FileResponse> {
    const storageKey = await this.storageService.save(command.data.content);

    try {
      return await this.saveRecord(command, {
        ...command.data,
        mimeType,
        storageKey,
      });
    } catch (error) {
      await this.storageService.remove(storageKey);
      throw error;
    }
  }

  // se guarda el archivo y historial en una sola transacción
  private async saveRecord(
    { user, ip }: UploadFileCommand,
    { content, originalName, mimeType, storageKey }: NewFile,
  ): Promise<FileResponse> {
    const fileId = randomUUID();

    const [file] = await this.prismaService.$transaction([
      this.prismaService.file.create({
        data: {
          id: fileId,
          uploadedById: user.id,
          areaId: user.areaId,
          originalName,
          storageKey,
          mimeType,
          sizeBytes: content.length,
          sha256: createHash('sha256').update(content).digest('hex'),
        },
        select: fileSelect,
      }),
      this.prismaService.auditLog.create({
        data: {
          action: 'FILE_UPLOAD',
          actorUserId: user.id,
          actorEmail: user.email,
          actorAreaId: user.areaId,
          fileId,
          fileName: originalName,
          ipAddress: ip,
        },
      }),
    ]);

    return file;
  }
}
