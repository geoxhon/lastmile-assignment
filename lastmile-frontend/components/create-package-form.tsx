import { useState } from "react";
import { Input, Label } from "@heroui/react";

import { LoadingButton } from "@/components/loading-button";
import { packagesApi } from "@/lib/api/packages";
import { messageFor } from "@/lib/api/error-message";

export function CreatePackageForm({ onSuccess }: { onSuccess: () => void }) {
  const [voucherId, setVoucherId] = useState("");
  const [postcode, setPostcode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    const v = voucherId.trim();
    const p = postcode.trim();

    if (!v || !p) return;

    setSubmitting(true);
    setError(null);

    try {
      await packagesApi.create({ voucherId: v, postcode: p });
      setVoucherId("");
      setPostcode("");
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
        <Label htmlFor="create-voucher">Voucher ID</Label>
        <Input
          id="create-voucher"
          placeholder="e.g. A1A"
          value={voucherId}
          onChange={(e) => setVoucherId(e.target.value)}
          disabled={submitting}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="create-postcode">Postcode</Label>
        <Input
          id="create-postcode"
          placeholder="5 digits, e.g. 10041"
          value={postcode}
          onChange={(e) => setPostcode(e.target.value)}
          disabled={submitting}
        />
      </div>

      <LoadingButton
        variant="primary"
        onPress={submit}
        isLoading={submitting}
        isDisabled={!voucherId.trim() || !postcode.trim()}
        loadingText="Creating…"
      >
        Create
      </LoadingButton>

      {error && <p className="text-sm text-danger">{error}</p>}
    </div>
  );
}