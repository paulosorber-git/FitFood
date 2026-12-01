import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/**
 * Reads a browser-only value without a setState-in-effect round trip.
 * The server render (and hydration) uses `serverValue`; the client then
 * switches to `getClientValue()`. The getter must return a stable value
 * (a primitive, or the same object) between calls.
 */
export function useClientValue<T>(getClientValue: () => T, serverValue: T): T {
  return useSyncExternalStore(noopSubscribe, getClientValue, () => serverValue);
}

/** `false` during server render and hydration, `true` once running in the browser. */
export function useIsClient(): boolean {
  return useClientValue(() => true, false);
}
