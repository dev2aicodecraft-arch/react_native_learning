import { useBiometricCredentials } from "@clerk/expo/biometrics";
import { useEffect, useState } from "react";

type Status = { state: "loading" } | { state: "on" } | { state: "off" } | { state: "unavailable" };

export function useBiometrics() {
  const { getAvailability } = useBiometricCredentials();
  const [status, setStatus] = useState<Status>({ state: "loading" });

  useEffect(() => {
    let active = true;
    getAvailability()
      .then(({ isAvailable, unavailableReason }) => {
        if (!active) return;
        if (isAvailable) {
          setStatus({ state: "on" });
          return;
        }
        const canAsk =
          unavailableReason === "no_local_credential" ||
          unavailableReason === "local_key_missing" ||
          unavailableReason === "server_credential_missing" ||
          unavailableReason === "server_credential_revoked";
        setStatus({ state: canAsk ? "off" : "unavailable" });
      })
      .catch(() => {
        if (active) setStatus({ state: "unavailable" });
      });
    return () => {
      active = false;
    };
  }, [getAvailability]);

  return { status };
}
