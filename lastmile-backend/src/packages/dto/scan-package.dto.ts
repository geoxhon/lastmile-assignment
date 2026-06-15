import { ApiProperty } from "@nestjs/swagger";
import { IsString, Length } from "class-validator";

export class ScanPackageDto {
  @ApiProperty({ example: "A1A", description: "Voucher ID to scan" })
  @IsString()
  @Length(1, 50)
  voucherId: string;
}