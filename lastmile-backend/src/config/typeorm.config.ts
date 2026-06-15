import { TypeOrmModuleOptions } from "@nestjs/typeorm";
import { ConfigService } from "@nestjs/config";
import { Package } from "@/packages/entities/package.entity";
import { Cluster } from "@/drivers/entities/cluster.entity";
import { Driver } from "@/drivers/entities/driver.entity";

export const typeOrmConfig = (
    config: ConfigService,
): TypeOrmModuleOptions => ({
    type: "postgres",
    host: config.get<string>("DATABASE_HOST", "postgres"),
    port: config.get<number>("DATABASE_PORT", 5432),
    username: config.get<string>("DATABASE_USER", "lastmile"),
    password: config.get<string>("DATABASE_PASSWORD", "changeme"),
    database: config.get<string>("DATABASE_NAME", "lastmile"),
    entities: [Driver, Cluster, Package],
    synchronize: true,
});