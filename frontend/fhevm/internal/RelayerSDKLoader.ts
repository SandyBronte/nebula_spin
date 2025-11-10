import { SDK_CDN_URL, SDK_LOCAL_URL } from "./constants";

type LoaderOptions = {
  trace?: (message?: unknown, ...optionalParams: unknown[]) => void;
};

export type FhevmWindowType = Window & {
  relayerSDK: any & { __initialized__?: boolean };
};

export function isFhevmWindowType(
  w: Window,
  trace?: (message?: unknown, ...optionalParams: unknown[]) => void
): w is FhevmWindowType {
  const result = Object.hasOwn(w, "relayerSDK");
  if (!result) {
    trace?.("[FHEVM] window.relayerSDK not found. Will load it from CDN.");
  }
  return result;
}

export class RelayerSDKLoader {
  #trace?: (message?: unknown, ...optionalParams: unknown[]) => void;
  constructor(options?: LoaderOptions) {
    this.#trace = options?.trace;
  }
  load(): Promise<boolean> {
    return new Promise((resolve) => {
      const w = window as any;
      if (Object.hasOwn(w, "relayerSDK")) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = SDK_CDN_URL;
      script.async = true;
      script.onload = () => {
        this.#trace?.("[FHEVM] Relayer SDK loaded.");
        resolve(true);
      };
      script.onerror = () => {
        this.#trace?.("[FHEVM] Failed to load Relayer SDK from CDN. Trying local fallback...");
        const fallback = document.createElement("script");
        fallback.src = SDK_LOCAL_URL;
        fallback.async = true;
        fallback.onload = () => {
          this.#trace?.("[FHEVM] Relayer SDK loaded from local fallback.");
          resolve(true);
        };
        fallback.onerror = () => {
          this.#trace?.("[FHEVM] Failed to load Relayer SDK from local fallback.");
          resolve(false);
        };
        document.body.appendChild(fallback);
      };
      document.body.appendChild(script);
    });
  }
}



