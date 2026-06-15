import { ApiProperty } from "@nestjs/swagger";

export class ErrorResponseDto {
    @ApiProperty({ example: 404, description: "HTTP status code" })
    statusCode: number;

    @ApiProperty({
        example: "Driver 5 not found",
        description: "Human-readable error message",
    })
    message: string;

    @ApiProperty({ example: "Not Found", description: "Error type" })
    error: string;
}