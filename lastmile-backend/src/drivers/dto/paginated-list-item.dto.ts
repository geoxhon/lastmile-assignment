import { ApiProperty } from "@nestjs/swagger";

export class PackageListItemDto {
  @ApiProperty({ example: "A1A", description: "Voucher identifier" })
  voucherId: string;

  @ApiProperty({ example: "10041", description: "Full delivery postcode" })
  postcode: string;

  @ApiProperty({
    example: true,
    description: "Whether the package has been scanned",
  })
  isScanned: boolean;

  @ApiProperty({
    example: "2026-06-15T09:24:00.000Z",
    nullable: true,
    description: "Timestamp of when the package was scanned, null if not scanned",
  })
  scannedAt: Date | null;
}