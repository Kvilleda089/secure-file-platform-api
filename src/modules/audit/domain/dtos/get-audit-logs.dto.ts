import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';
import { PaginationDto } from 'src/common/dto';
import { AuditAction } from 'src/generated/prisma/client';

export class GetAuditLogsDto extends PaginationDto {
  @IsInt()
  @Min(1)
  @Max(25)
  declare limit?: number;

  @IsOptional()
  @IsEnum(AuditAction)
  action?: AuditAction;
}
