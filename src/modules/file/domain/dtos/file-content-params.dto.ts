import { IsIn, IsUUID } from 'class-validator';

export const DISPOSITIONS = {
  view: 'inline',
  download: 'attachment',
} as const;

export class FileContentParamsDto {
  @IsUUID()
  declare id: string;

  @IsIn(Object.keys(DISPOSITIONS))
  declare action: keyof typeof DISPOSITIONS;
}
