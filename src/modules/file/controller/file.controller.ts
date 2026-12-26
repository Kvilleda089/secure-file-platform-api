import {
  BadRequestException,
  Controller,
  Get,
  Post,
  Query,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import { basename } from 'node:path';
import type {} from 'multer';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import type { AuthUser } from 'src/modules/auth/domain/auth-user';
import { UploadFileCommand } from '../command/impl/upload-file.command';
import { MAX_FILE_SIZE } from '../domain/helpers/file-type.helper';
import { GetFilesDto } from '../domain';
import { GetAllFileQuery } from '../query/impl/get-all-file.query';

@Controller('files')
export class FileController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: MAX_FILE_SIZE, files: 1 } }),
  )
  uploadFile(
    @UploadedFile() file: Express.Multer.File | undefined,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    if (!file) throw new BadRequestException('Debes adjuntar un archivo');

    // conservamos tildes y ñ
    const name = basename(
      Buffer.from(file.originalname, 'latin1').toString('utf8'),
    ).slice(-255);

    return this.commandBus.execute(
      new UploadFileCommand(
        { content: file.buffer, originalName: name },
        user,
        req.ip ?? '0.0.0.0',
      ),
    );
  }

  @Get()
  getAllFile(@Query() filters: GetFilesDto, @CurrentUser() user: AuthUser) {
    return this.queryBus.execute(new GetAllFileQuery(filters, user));
  }
}
