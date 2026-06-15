import { Button, Spinner } from "@heroui/react";
import type { ButtonProps } from "@heroui/react";

interface LoadingButtonProps extends ButtonProps {
  isLoading?: boolean;
  loadingText?: string;
}

export function LoadingButton({
  isLoading = false,
  loadingText,
  children,
  isDisabled,
  ...props
}: LoadingButtonProps) {
  return (
    <Button
      {...props}
      isPending={isLoading}
      isDisabled={isDisabled || isLoading}
    >
      {isLoading ? (
        <>
          <Spinner size="sm" />
          {loadingText ?? children}
        </>
      ) : (
        children
      )}
    </Button>
  );
}