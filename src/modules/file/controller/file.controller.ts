import {
  BadRequestException,
  Controller,
  Delete,
  Get,
  Header,
  Param,
  ParseUUIDPipe,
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
import type { AuthUser } from 'src/modules/auth/domain/interface/auth-user';
import { UploadFileCommand } from '../command/impl/upload-file.command';
import { MAX_FILE_SIZE } from '../domain/helpers/file-type.helper';
import { GetFilesDto } from '../domain';
import { GetAllFileQuery } from '../query/impl/get-all-file.query';
import { GetFileContentQuery } from '../query/impl/get-file-content.query';
import { toStreamableFile } from '../domain/helpers/streamable-file.helper';
import {
  DISPOSITIONS,
  FileContentParamsDto,
} from '../domain/dtos/file-content-params.dto';
import { FileContent } from '../domain/interface/file-content.interface';
import { DeleteFileCommand } from '../command/impl/delete-file.command';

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

  @Get(':id/:action')
  @Header('Cache-Control', 'no-store')
  async getFileContent(
    @Param() { id, action }: FileContentParamsDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    const query = new GetFileContentQuery(id, user, req.ip ?? '0.0.0.0');
    const file = await this.queryBus.execute<GetFileContentQuery, FileContent>(
      query,
    );
    return toStreamableFile(file, DISPOSITIONS[action]);
  }

  @Delete(':id')
  deleteFile(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.commandBus.execute(
      new DeleteFileCommand(id, user, req.ip ?? '0.0.0.0'),
    );
  }
}
