import { IsNumber, IsPositive, Min, Max } from 'class-validator';

export class CommitViewsDto {
  @IsNumber()
  @IsPositive()
  @Min(10)
  @Max(1000) // Sanity limit for a single grab
  amount: number;
}
