import { ReactNode } from "react";
import { Button, Modal, useOverlayState } from "@heroui/react";

interface PackageModalProps {
  triggerLabel: string;
  triggerVariant?: "primary" | "secondary" | "outline";
  title: string;
  children: (close: () => void) => ReactNode;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function PackageModal({
  triggerLabel,
  triggerVariant = "primary",
  title,
  children,
  isOpen,
  onOpenChange,
}: PackageModalProps) {
  const state = useOverlayState();

  // controlled when isOpen is provided, otherwise self-managed
  const open = isOpen ?? state.isOpen;
  const setOpen = onOpenChange ?? state.setOpen;

  return (
    <Modal>
      <Button variant={triggerVariant} onPress={() => setOpen(true)}>
        {triggerLabel}
      </Button>
      <Modal.Backdrop variant="blur" isOpen={open} onOpenChange={setOpen}>
        <Modal.Container size="sm">
          <Modal.Dialog>
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading>{title}</Modal.Heading>
            </Modal.Header>
            <Modal.Body className="pb-6">
              {children(() => setOpen(false))}
            </Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}