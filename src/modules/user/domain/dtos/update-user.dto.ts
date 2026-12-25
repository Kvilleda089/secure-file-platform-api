import { Transform } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsEmail,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  ValidateIf,
} from 'class-validator';

const present = (_: object, value: unknown) => value !== undefined;

export class UpdateUserDto {
  @ValidateIf(present)
  @IsString()
  @Length(1, 80)
  firstName?: string;

  @ValidateIf(present)
  @IsString()
  @Length(1, 80)
  lastName?: string;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @ValidateIf(present)
  @IsEmail()
  email?: string;

  @ValidateIf(present)
  @IsInt()
  roleId?: number;

  @IsOptional()
  @IsUUID()
  areaId?: string | null;

  @ValidateIf(present)
  @IsArray()
  @ArrayUnique()
  @IsUUID(undefined, { each: true })
  managedAreaIds?: string[];

  @ValidateIf(present)
  @IsBoolean()
  isActive?: boolean;
}
