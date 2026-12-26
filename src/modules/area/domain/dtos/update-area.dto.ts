import { IsBoolean, IsString, Length, ValidateIf } from 'class-validator';

export class UpdateAreaDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @Length(2, 120)
  name?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  isActive?: boolean;
}
