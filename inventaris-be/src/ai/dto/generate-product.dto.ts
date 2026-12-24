import { IsString, MaxLength, MinLength } from 'class-validator';

export class GenerateProductDto {
  @IsString()
  @MinLength(5)
  @MaxLength(1000)
  prompt: string;
}