import type { AppProps } from "next/app";

import { ThemeProvider as NextThemesProvider } from "next-themes";

import { fontSans, fontMono } from "@/config/fonts";
import "@/styles/globals.css";
import { useDispatchEvents } from "@/hooks/use-dispatch-events";
import { DispatchEvent } from "@/lib/ws/dispatch-socket";
import { Toast, toast } from "@heroui/react";

function GlobalNotifications() {
  useDispatchEvents((event: DispatchEvent) => {
    switch (event.type) {
      case "package.scanned":
        toast.success("Package scanned", {
          description: event.payload.voucherId
            ? `Voucher ${event.payload.voucherId} marked as scanned`
            : undefined,
        });
        break;
      case "package.created":
        toast.info("Package created", {
          description: event.payload.voucherId
            ? `Voucher ${event.payload.voucherId} added`
            : undefined,
        });
        break;
      case "system.reset":
        toast.warning("System reset", {
          description: "All packages have been cleared",
        });
        break;
    }
  });

  return null;
}

export default function App({ Component, pageProps }: AppProps) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="light">
      <Toast.Provider placement="top end" />
      <GlobalNotifications />
      <Component {...pageProps} />
    </NextThemesProvider>
  );
}

export const fonts = {
  sans: fontSans.style.fontFamily,
  mono: fontMono.style.fontFamily,
};


