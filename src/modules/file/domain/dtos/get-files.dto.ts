import { IsOptional, IsString, Max, MaxLength } from 'class-validator';
import { PaginationDto } from 'src/common/dto';

export class GetFilesDto extends PaginationDto {
  @Max(100)
  declare limit?: number;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  search?: string;
}
