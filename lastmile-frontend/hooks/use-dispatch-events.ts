import { useEffect, useRef } from "react";

import { dispatchSocket, DispatchEvent } from "@/lib/ws/dispatch-socket";

export function useDispatchEvents(onEvent: (event: DispatchEvent) => void) {
  // keep latest callback without re-subscribing each render
  const ref = useRef(onEvent);
  ref.current = onEvent;

  useEffect(() => {
    const unsubscribe = dispatchSocket.subscribe((event) => {
      ref.current(event);
    });

    return unsubscribe;
  }, []);
}