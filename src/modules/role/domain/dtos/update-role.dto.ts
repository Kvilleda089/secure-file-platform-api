import { IsString, Length } from 'class-validator';

export class UpdateRoleDto {
  @IsString()
  @Length(3, 60)
  name!: string;
}
