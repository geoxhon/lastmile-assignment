import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Cluster } from "../../drivers/entities/cluster.entity";
import { Driver } from "../../drivers/entities/driver.entity";

@Entity("packages")
export class Package {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true })
    voucherId: string;

    @Column()
    postcode: string;

    @Column({ type: "timestamptz", nullable: true })
    scannedAt: Date | null;

    @ManyToOne(() => Cluster, (cluster) => cluster.packages, { nullable: true })
    cluster: Cluster | null;

    @ManyToOne(() => Driver, (driver) => driver.packages, { nullable: true })
    driver: Driver | null;

    @CreateDateColumn()
    createdAt: Date;
}