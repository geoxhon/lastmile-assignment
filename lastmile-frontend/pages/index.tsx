import { useState } from "react";
import {
  Card,
  CardHeader,
  Chip,
  Input,
  Button,
  ProgressBar,
  Label,
} from "@heroui/react";
import { useRouter } from "next/router";

import DefaultLayout from "@/layouts/default";
import { useApiCall } from "@/hooks/use-api-call";
import { driversApi } from "@/lib/api/drivers";
import { DriverStatus } from "@/lib/api/types";
import { useDispatchEvents } from "@/hooks/use-dispatch-events";

export default function IndexPage() {
  const {
    data: drivers,
    loading,
    error,
    reload
  } = useApiCall<DriverStatus[]>(() => driversApi.list());

  useDispatchEvents(() => {
    reload();
  });

  return (
    <DefaultLayout>
      <div className="flex flex-col gap-8">
        <header>
          <h1 className="text-2xl font-bold">Warehouse dashboard</h1>
          <p className="text-default-500">
            Scan packages and track driver readiness
          </p>
        </header>

        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold">Quick actions</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <QuickActionCard
              title="Scan package"
              description="Scan a voucher to mark it ready for its driver"
              action="scan"
            />
            <QuickActionCard
              title="Create package"
              description="Add a new parcel and auto-assign it to a driver"
              action="create"
            />
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold">Driver status</h2>

          {loading && <p className="text-default-500">Loading drivers…</p>}
          {error && <p className="text-danger">{error}</p>}

          {drivers && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {drivers.map((driver) => (
                <DriverCard key={driver.id} driver={driver} />
              ))}
            </div>
          )}
        </section>
      </div>
    </DefaultLayout>
  );
}

function QuickActionCard({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action: "scan" | "create";
}) {
  const router = useRouter();

  const go = () => {
    router.push(`/packages?action=${action}`);
  };

  return (
    <Card
      variant="secondary"
      className="cursor-pointer transition-colors hover:bg-surface-secondary"
      role="button"
      tabIndex={0}
      onClick={go}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          go();
        }
      }}
    >
      <Card.Header>
        <Card.Title>{title}</Card.Title>
        <Card.Description>{description}</Card.Description>
      </Card.Header>
      <Card.Content>
        <span className="text-sm font-medium text-primary">
          Open →
        </span>
      </Card.Content>
    </Card>
  );
}

function DriverCard({ driver }: { driver: DriverStatus }) {
  const pct =
    driver.packagesAssigned === 0
      ? 0
      : Math.round((driver.packagesScanned / driver.packagesAssigned) * 100);

  return (
    <Card>
      <Card.Header className="flex items-start justify-between">
        <div>
          <Card.Title>{driver.name}</Card.Title>
          <Card.Description>
            Cluster {driver.cluster} · {driver.postcodePrefix}xxx
          </Card.Description>
        </div>
        {driver.readyToDepart && (
          <Chip color="success" size="sm">
            Ready to depart
          </Chip>
        )}
      </Card.Header>
      <Card.Content className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-default-500">Scanned</span>
          <span className="text-xl font-semibold">
            {driver.packagesScanned} / {driver.packagesAssigned}
          </span>
        </div>
        <ProgressBar
          aria-label={`${driver.name} scan progress`}
          value={pct}
        />
      </Card.Content>
    </Card>
  );
}
