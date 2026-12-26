import { IsString, Length } from 'class-validator';

export class CreateAreaDto {
  @IsString()
  @Length(2, 120)
  name!: string;
}
