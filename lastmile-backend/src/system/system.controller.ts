import { Controller, HttpCode, Post } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { SystemService } from "./system.service";

@ApiTags("system")
@Controller("system")
export class SystemController {
  constructor(private readonly systemService: SystemService) {}

  @Post("reset")
  @HttpCode(200)
  @ApiOperation({
    summary: "Reset the system",
    description:
      "Deletes all packages and returns the system to its initial seeded state. Drivers and clusters are preserved.",
  })
  @ApiOkResponse({ description: "System reset successfully." })
  reset(): Promise<{ deleted: number }> {
    return this.systemService.reset();
  }
}