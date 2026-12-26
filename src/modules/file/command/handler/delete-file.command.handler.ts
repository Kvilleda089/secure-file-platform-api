import { ForbiddenException, Logger, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ResponseDto } from 'src/common/dto';
import {
  deletableFilesFilter,
  visibleFilesFilter,
} from 'src/common/permissions/file-access.policy';
import { handleError } from 'src/database/helpers/handle-error';
import { PrismaService } from 'src/database/prisma.service';
import { AuditAction } from 'src/generated/prisma/client';
import { buildFileAudit } from '../../domain/helpers/file-audit.helper';
import { AuditFile } from '../../domain/interface/audit-file.interface';
import { DeleteFileCommand } from '../impl/delete-file.command';

@CommandHandler(DeleteFileCommand)
export class DeleteFileHandler implements ICommandHandler<DeleteFileCommand> {
  private readonly logger = new Logger(DeleteFileHandler.name);

  constructor(private readonly prismaService: PrismaService) {}

  async execute(command: DeleteFileCommand): Promise<ResponseDto<null>> {
    try {
      const file = await this.findDeletableFile(command);
      await this.softDelete(command, file);

      this.logger.log(`Archivo ${file.id} eliminado por ${command.user.id}`);
      return {
        statusCode: 200,
        message: 'Archivo eliminado correctamente',
        data: null,
      };
    } catch (error) {
      handleError(error, this.logger, 'Error al eliminar el archivo');
    }
  }

  private async findDeletableFile(
    command: DeleteFileCommand,
  ): Promise<AuditFile> {
    const file = await this.prismaService.file.findFirst({
      where: {
        id: command.fileId,
        deletedAt: null,
        AND: [deletableFilesFilter(command.user)],
      },
      select: { id: true, originalName: true },
    });

    return file ?? this.rejectDelete(command);
  }

  // Se registra el intento, aunque responda 403 o 404 si no pudo ver el archivo
  private async rejectDelete(command: DeleteFileCommand): Promise<never> {
    const where = { id: command.fileId, deletedAt: null };
    const file = await this.prismaService.file.findFirst({
      where,
      select: { id: true, originalName: true },
    });
    if (!file) throw new NotFoundException('Archivo no encontrado');

    await this.prismaService.auditLog.create({
      data: buildFileAudit(command, AuditAction.ACCESS_DENIED, file),
    });

    const canView = await this.prismaService.file.count({
      where: { ...where, AND: [visibleFilesFilter(command.user)] },
    });
    if (!canView) throw new NotFoundException('Archivo no encontrado');
    throw new ForbiddenException(
      'No tienes permiso para eliminar este archivo',
    );
  }

  // Eliminación Lógica, el registro y el archivo se conserva en disco
  private async softDelete(
    command: DeleteFileCommand,
    file: AuditFile,
  ): Promise<void> {
    await this.prismaService.$transaction([
      this.prismaService.file.update({
        where: { id: file.id, deletedAt: null },
        data: { deletedAt: new Date(), deletedById: command.user.id },
      }),
      this.prismaService.auditLog.create({
        data: buildFileAudit(command, AuditAction.FILE_DELETE, file),
      }),
    ]);
  }
}
