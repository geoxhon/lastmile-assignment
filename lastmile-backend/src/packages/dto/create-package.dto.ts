import { ApiProperty } from "@nestjs/swagger";
import { IsString, Length, Matches } from "class-validator";

export class CreatePackageDto {
  @ApiProperty({ example: "A1A", description: "Unique voucher identifier" })
  @IsString()
  @Length(1, 50)
  voucherId: string;

  @ApiProperty({
    example: "10041",
    description: "Full 5-digit delivery postcode",
  })
  @IsString()
  @Matches(/^\d{5}$/, { message: "postcode must be exactly 5 digits" })
  postcode: string;
}