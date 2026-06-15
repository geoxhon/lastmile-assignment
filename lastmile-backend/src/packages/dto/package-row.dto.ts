import { ApiProperty } from "@nestjs/swagger";

export class PackageRowDto {
  @ApiProperty({ example: 1, description: "Package ID" })
  id: number;

  @ApiProperty({ example: "A1A", description: "Voucher identifier" })
  voucherId: string;

  @ApiProperty({
    example: "Moe",
    nullable: true,
    description: "Name of the assigned driver, null if unassigned",
  })
  assignedDriver: string | null;

  @ApiProperty({
    example: "2026-06-15T09:24:00.000Z",
    nullable: true,
    description: "When the package was scanned, null if not yet scanned",
  })
  scannedAt: Date | null;

  @ApiProperty({
    example: "2026-06-15T08:00:00.000Z",
    description: "When the package was created",
  })
  createdAt: Date;
}