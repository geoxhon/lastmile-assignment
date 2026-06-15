import { useState } from "react";
import { Input, Label } from "@heroui/react";

import { LoadingButton } from "@/components/loading-button";
import { packagesApi } from "@/lib/api/packages";
import { messageFor } from "@/lib/api/error-message";

export function ScanPackageForm({ onSuccess }: { onSuccess: () => void }) {
  const [voucherId, setVoucherId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    const v = voucherId.trim();

    if (!v) return;

    setSubmitting(true);
    setError(null);

    try {
      await packagesApi.scan(v);
      setVoucherId("");
      onSuccess();
    } catch (err) {
      setError(messageFor(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="scan-voucher">Voucher ID</Label>
        <Input
          id="scan-voucher"
          placeholder="Type or paste, then press Enter"
          value={voucherId}
          onChange={(e) => setVoucherId(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") submit();
          }}
          disabled={submitting}
          autoFocus
        />
      </div>

      <LoadingButton
        variant="primary"
        onPress={submit}
        isLoading={submitting}
        isDisabled={!voucherId.trim()}
        loadingText="Scanning…"
      >
        Scan
      </LoadingButton>

      {error && <p className="text-sm text-danger">{error}</p>}
    </div>
  );
}