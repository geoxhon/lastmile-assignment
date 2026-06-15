import { ApiProperty } from "@nestjs/swagger";

export class DriverStatusDto {
  @ApiProperty({ example: 1, description: "Driver unique identifier" })
  id: number;

  @ApiProperty({ example: "Moe", description: "Driver name" })
  name: string;

  @ApiProperty({
    example: "A",
    description: "Name of the cluster assigned to this driver",
  })
  cluster: string;

  @ApiProperty({
    example: "10",
    description: "First two digits of the postcodes in this driver's cluster",
  })
  postcodePrefix: string;

  @ApiProperty({
    example: 4,
    description: "Total packages assigned to this driver",
  })
  packagesAssigned: number;

  @ApiProperty({
    example: 3,
    description: "How many of the assigned packages have been scanned",
  })
  packagesScanned: number;

  @ApiProperty({
    example: false,
    description:
      "True when every assigned package has been scanned (ready to depart). False when the driver has no packages or some remain unscanned.",
  })
  readyToDepart: boolean;
}