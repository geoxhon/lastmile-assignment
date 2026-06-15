import {
  Column,
  Entity,
  OneToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Cluster } from "./cluster.entity";
import { Package } from "../../packages/entities/package.entity";

@Entity("drivers")
export class Driver {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true })
    name: string;

    @OneToOne(() => Cluster, (cluster) => cluster.driver)
    cluster: Cluster;

    @OneToMany(() => Package, (pkg) => pkg.driver)
    packages: Package[];
}