import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Driver } from "./driver.entity";
import { Package } from "../../packages/entities/package.entity";

@Entity("clusters")
export class Cluster {
    @PrimaryGeneratedColumn()
    id: number;

    // e.g. "A", "B", "C"
    @Column({ unique: true })
    name: string;

    // first two digits of the postcode, e.g. "10", "11", "16"
    @Column({ unique: true })
    postcodePrefix: string;

    @OneToOne(() => Driver, (driver) => driver.cluster)
    @JoinColumn()
    driver: Driver;

    @OneToMany(() => Package, (pkg) => pkg.cluster)
    packages: Package[];
}