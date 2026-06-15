import { useCallback, useEffect, useState } from "react";
import { Table, Chip, Spinner } from "@heroui/react";

import DefaultLayout from "@/layouts/default";
import { driversApi } from "@/lib/api/drivers";
import { messageFor } from "@/lib/api/error-message";
import { DriverStatus } from "@/lib/api/types";
import { useDispatchEvents } from "@/hooks/use-dispatch-events";

export default function DriversPage() {
  const [drivers, setDrivers] = useState<DriverStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await driversApi.list();
      setDrivers(data);
      setError(null);
    } catch (err) {
      setError(messageFor(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useDispatchEvents(() => {
    load();
  });

  return (
    <DefaultLayout>
      <div className="flex flex-col gap-6">
        <header>
          <h1 className="text-2xl font-bold">Drivers</h1>
          <p className="text-default-500">
            Cluster assignments and live scan readiness
          </p>
        </header>

        {error && <p className="text-sm text-danger">{error}</p>}

        <Table aria-label="Drivers table">
          <Table.ScrollContainer>
            <Table.Content aria-label="Drivers">
              <Table.Header>
                <Table.Column id="name">Driver</Table.Column>
                <Table.Column id="cluster">Cluster</Table.Column>
                <Table.Column id="prefix">Postcode prefix</Table.Column>
                <Table.Column id="assigned">Assigned</Table.Column>
                <Table.Column id="scanned">Scanned</Table.Column>
                <Table.Column id="status">Status</Table.Column>
              </Table.Header>
              <Table.Body
                renderEmptyState={() => (
                    <div className="flex min-h-[120px] items-center justify-center py-8 text-default-500">
                    {loading ? (
                        <Spinner size="sm" />
                    ) : (
                        "No drivers yet"
                    )}
                    </div>
                )}
              >
                {drivers.map((driver) => (
                  <Table.Row key={driver.id}>
                    <Table.Cell>{driver.name}</Table.Cell>
                    <Table.Cell>{driver.cluster}</Table.Cell>
                    <Table.Cell>{driver.postcodePrefix}xxx</Table.Cell>
                    <Table.Cell>{driver.packagesAssigned}</Table.Cell>
                    <Table.Cell>
                      {driver.packagesScanned} / {driver.packagesAssigned}
                    </Table.Cell>
                    <Table.Cell>
                      {driver.readyToDepart ? (
                        <Chip color="success" size="sm">
                          Ready to depart
                        </Chip>
                      ) : (
                        <Chip size="sm">
                          {driver.packagesAssigned === 0
                            ? "No packages"
                            : "In progress"}
                        </Chip>
                      )}
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Content>
          </Table.ScrollContainer>
        </Table>
      </div>
    </DefaultLayout>
  );
}