import { useCallback, useEffect, useMemo, useState } from "react";
import type { SortDescriptor } from "@heroui/react";
import { Table, Chip, Pagination, Spinner } from "@heroui/react";
import { useRouter } from "next/router";
import DefaultLayout from "@/layouts/default";
import { PackageModal } from "@/components/package-modal";
import { ScanPackageForm } from "@/components/scan-package-form";
import { CreatePackageForm } from "@/components/create-package-form";
import { messageFor } from "@/lib/api/error-message";
import { packagesApi } from "@/lib/api/packages";
import { PackageSortField, PackageRow, PaginationMeta } from "@/lib/api/types";
import { TablePagination } from "@/components/table-pagination";
import { useDispatchEvents } from "@/hooks/use-dispatch-events";


const COLUMNS: { id: PackageSortField; label: string }[] = [
  { id: "id", label: "ID" },
  { id: "voucherId", label: "Voucher" },
  { id: "driver", label: "Driver" },
  { id: "scannedAt", label: "Scanned at" },
  { id: "createdAt", label: "Created at" },
];

const LIMIT = 10;

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString();
}

function SortArrow({ direction }: { direction?: "ascending" | "descending" }) {
  if (!direction) {
    return (
      <span aria-hidden="true" className="text-xs text-default-300">
        ↕
      </span>
    );
  }

  return (
    <span aria-hidden="true" className="text-xs">
      {direction === "ascending" ? "↑" : "↓"}
    </span>
  );
}

export default function PackagesPage() {
  const [rows, setRows] = useState<PackageRow[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<SortDescriptor>({
    column: "createdAt",
    direction: "descending",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await packagesApi.list({
        page,
        limit: LIMIT,
        sortBy: sort.column as PackageSortField,
        order: sort.direction === "ascending" ? "ASC" : "DESC",
      });
      setRows(res.data);
      setMeta(res.meta);
      setError(null);
    } catch (err) {
      setError(messageFor(err));
    } finally {
      setLoading(false);
    }
  }, [page, sort]);

  useEffect(() => {
    load();
  }, [load]);
  
  useDispatchEvents(() => {
    load();
  });

  const onSortChange = (descriptor: SortDescriptor) => {
    setSort(descriptor);
    setPage(1);
  };

  const refresh = () => load();

  const router = useRouter();
  const [scanOpen, setScanOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    if (!router.isReady) return;

    const action = router.query.action;

    if (action === "scan") setScanOpen(true);
    if (action === "create") setCreateOpen(true);

    // clear the param so a refresh doesn't reopen the modal
    if (action) {
       router.replace("/packages", undefined, { shallow: true });
    }
  }, [router.isReady, router.query.action]);

  return (
    <DefaultLayout>
      <div className="flex flex-col gap-6">
        <header className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Packages</h1>
            <p className="text-default-500">
              All packages with their assigned driver and scan status
            </p>
          </div>
          <div className="flex gap-2">
            <PackageModal
            triggerLabel="Scan package"
            triggerVariant="outline"
            title="Scan package"
            isOpen={scanOpen}
            onOpenChange={setScanOpen}
            >
            {(close) => (
                <ScanPackageForm
                onSuccess={() => {
                    refresh();
                    close();
                }}
                />
            )}
            </PackageModal>

            <PackageModal
            triggerLabel="Add package"
            title="Add package"
            isOpen={createOpen}
            onOpenChange={setCreateOpen}
            >
            {(close) => (
                <CreatePackageForm
                onSuccess={() => {
                    refresh();
                    close();
                }}
                />
            )}
            </PackageModal>
          </div>
        </header>

        {error && <p className="text-sm text-danger">{error}</p>}

        <Table aria-label="Packages table">
          <Table.ScrollContainer>
            <Table.Content
              aria-label="Packages"
              sortDescriptor={sort}
              onSortChange={onSortChange}
            >
             <Table.Header>
                {COLUMNS.map((col) => (
                    <Table.Column key={col.id} id={col.id} allowsSorting>
                    {({ sortDirection }) => (
                        <span className="inline-flex items-center gap-1">
                        {col.label}
                        <SortArrow direction={sortDirection} />
                        </span>
                    )}
                    </Table.Column>
                ))}
             </Table.Header>
              <Table.Body
                renderEmptyState={() => (
                    <div className="flex min-h-[120px] items-center justify-center py-8 text-default-500">
                    {loading ? (
                        <Spinner size="sm" />
                    ) : (
                        "No packages yet"
                    )}
                    </div>
                )}
              >
                {rows.map((pkg) => (
                  <Table.Row key={pkg.id}>
                    <Table.Cell>{pkg.id}</Table.Cell>
                    <Table.Cell>{pkg.voucherId}</Table.Cell>
                    <Table.Cell>
                      {pkg.assignedDriver ?? (
                        <span className="text-default-400">unassigned</span>
                      )}
                    </Table.Cell>
                    <Table.Cell>
                      {pkg.scannedAt ? (
                        <Chip size="sm" color="success">
                          {formatDate(pkg.scannedAt)}
                        </Chip>
                      ) : (
                        <Chip size="sm">
                          Not scanned
                        </Chip>
                      )}
                    </Table.Cell>
                    <Table.Cell>{formatDate(pkg.createdAt)}</Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Content>
          </Table.ScrollContainer>

          {meta && meta.totalPages > 1 && (
            <Table.Footer>
                <TablePagination
                page={page}
                totalPages={meta.totalPages}
                total={meta.total}
                limit={LIMIT}
                onPageChange={setPage}
                />
            </Table.Footer>
          )}
        </Table>
      </div>
    </DefaultLayout>
  );
}