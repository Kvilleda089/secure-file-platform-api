import { Logger, NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { visibleFilesFilter } from 'src/common/permissions/file-access.policy';
import { handleError } from 'src/database/helpers/handle-error';
import { PrismaService } from 'src/database/prisma.service';
import { AuditAction } from 'src/generated/prisma/client';
import { StorageService } from 'src/storage/storage.service';
import { FileContent } from '../../domain/interface/file-content.interface';
import { GetFileContentQuery } from '../impl/get-file-content.query';

@QueryHandler(GetFileContentQuery)
export class GetFileContentHandler implements IQueryHandler<GetFileContentQuery> {
  private readonly logger = new Logger(GetFileContentHandler.name);

  constructor(
    private readonly prismaService: PrismaService,
    private readonly storageService: StorageService,
  ) {}

  async execute(query: GetFileContentQuery): Promise<FileContent> {
    try {
      this.logger.debug(`Visualizando Archivo `);
      const file = await this.findVisibleFile(query);
      const content = await this.storageService.read(file.storageKey);
      await this.saveAudit(query, AuditAction.FILE_DOWNLOAD, file.originalName);

      this.logger.debug(`Visualizando Archivo ${file.originalName}`);
      return {
        content,
        originalName: file.originalName,
        mimeType: file.mimeType,
      };
    } catch (error) {
      this.logger.error(`Error al obtener archivo: ${error}`);
      handleError(error, this.logger, 'Error al obtener el archivo');
    }
  }

  //Buscamos el archivo siguiendo las reglas de permisos otorgados
  private async findVisibleFile(query: GetFileContentQuery) {
    const file = await this.prismaService.file.findFirst({
      where: {
        id: query.fileId,
        deletedAt: null,
        AND: [visibleFilesFilter(query.user)],
      },
      select: { originalName: true, mimeType: true, storageKey: true },
    });
    if (file) return file;

    await this.auditDenied(query);
    throw new NotFoundException('Archivo no encontrado');
  }

  // Si no se tienen permisos para visualizar archivos, registramos en historial
  private async auditDenied(query: GetFileContentQuery): Promise<void> {
    const file = await this.prismaService.file.findFirst({
      where: { id: query.fileId, deletedAt: null },
      select: { originalName: true },
    });
    if (!file) return;

    await this.saveAudit(query, AuditAction.ACCESS_DENIED, file.originalName);
  }

  private async saveAudit(
    { fileId, user, ip }: GetFileContentQuery,
    action: AuditAction,
    fileName: string,
  ): Promise<void> {
    await this.prismaService.auditLog.create({
      data: {
        action,
        actorUserId: user.id,
        actorEmail: user.email,
        actorAreaId: user.areaId,
        fileId,
        fileName,
        ipAddress: ip,
      },
    });
  }
}
