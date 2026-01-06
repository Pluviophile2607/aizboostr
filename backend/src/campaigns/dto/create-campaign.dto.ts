import { IsNotEmpty, IsNumber, IsString, IsPositive, Min, IsUrl, IsOptional } from 'class-validator';

export class CreateCampaignDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsUrl()
  mediaUrl: string;

  @IsNumber()
  @IsPositive()
  @Min(100)
  totalViews: number;

  @IsNumber()
  @IsPositive()
  pricePerView: number;
}
