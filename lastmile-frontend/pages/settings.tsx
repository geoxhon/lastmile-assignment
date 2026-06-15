import { useState } from "react";
import { useTheme } from "next-themes";
import { Button, Modal, useOverlayState } from "@heroui/react";

import DefaultLayout from "@/layouts/default";
import { LoadingButton } from "@/components/loading-button";
import { systemApi } from "@/lib/api/system";
import { messageFor } from "@/lib/api/error-message";


export default function SettingsPage() {
  return (
    <DefaultLayout>
      <div className="mx-auto flex max-w-2xl flex-col gap-8">
        <header>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="text-default-500">Manage appearance and system data</p>
        </header>

        <ThemeSection />
        <DangerZone />
      </div>
    </DefaultLayout>
  );
}

function ThemeSection() {
  const { theme, setTheme } = useTheme();

  return (
    <section className="flex flex-col gap-3">
      <p className="text-sm text-default-500">Appearance</p>
      <div className="flex items-center justify-between rounded-large border border-divider bg-content1 px-5 py-4">
        <div>
          <p className="font-medium">Theme</p>
          <p className="text-sm text-default-500">
            Switch between light and dark mode
          </p>
        </div>
        <div className="inline-flex overflow-hidden rounded-medium border border-divider">
          <button
            className={`px-4 py-1.5 text-sm transition-colors ${
              theme === "light"
                ? "bg-default-100 font-medium"
                : "text-default-500"
            }`}
            onClick={() => setTheme("light")}
          >
            Light
          </button>
          <button
            className={`border-l border-divider px-4 py-1.5 text-sm transition-colors ${
              theme === "dark"
                ? "bg-default-100 font-medium"
                : "text-default-500"
            }`}
            onClick={() => setTheme("dark")}
          >
            Dark
          </button>
        </div>
      </div>
    </section>
  );
}

function DangerZone() {
  const confirm = useOverlayState();
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const doReset = async () => {
    setResetting(true);
    setError(null);

    try {
      await systemApi.reset();
      confirm.close();
    } catch (err) {
      setError(messageFor(err));
    } finally {
      setResetting(false);
    }
  };

  return (
    <section className="flex flex-col gap-3">
      <p className="text-sm text-default-500">Danger zone</p>
      <div className="flex items-center justify-between gap-4 rounded-large border border-danger-200 bg-content1 px-5 py-4">
        <div>
          <p className="font-medium">Reset system</p>
          <p className="text-sm text-default-500">
            Delete all packages and return to the initial seeded state. Drivers
            and clusters are kept.
          </p>
        </div>

        <Modal>
          <Button
            variant="danger"
            className="flex-shrink-0"
            onPress={confirm.open}
          >
            Reset
          </Button>
          <Modal.Backdrop
            variant="blur"
            isOpen={confirm.isOpen}
            onOpenChange={confirm.setOpen}
          >
            <Modal.Container size="sm">
              <Modal.Dialog>
                <Modal.CloseTrigger />
                <Modal.Header>
                  <Modal.Heading>Reset system?</Modal.Heading>
                </Modal.Header>
                <Modal.Body>
                  <p className="text-sm text-default-600">
                    This permanently deletes all packages. Drivers and clusters
                    stay in place. This cannot be undone.
                  </p>
                  {error && (
                    <p className="mt-2 text-sm text-danger">{error}</p>
                  )}
                </Modal.Body>
                <Modal.Footer>
                  <Button variant="outline" slot="close">
                    Cancel
                  </Button>
                  <LoadingButton
                    variant="danger"
                    onPress={doReset}
                    isLoading={resetting}
                    loadingText="Resetting…"
                  >
                    Reset everything
                  </LoadingButton>
                </Modal.Footer>
              </Modal.Dialog>
            </Modal.Container>
          </Modal.Backdrop>
        </Modal>
      </div>
    </section>
  );
}