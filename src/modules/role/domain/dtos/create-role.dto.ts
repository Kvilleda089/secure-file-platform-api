import {
  IsBoolean,
  IsInt,
  IsString,
  Length,
  Matches,
  Max,
  Min,
} from 'class-validator';

export class CreateRoleDto {
  @Matches(/^[A-Z_]{3,30}$/)
  code!: string;

  @IsString()
  @Length(3, 60)
  name!: string;

  @IsInt()
  @Min(1)
  @Max(10)
  hierarchyLevel!: number;

  @IsBoolean()
  requiresArea!: boolean;

  @IsBoolean()
  managesAreas!: boolean;
}
