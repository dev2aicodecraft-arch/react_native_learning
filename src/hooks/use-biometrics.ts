import { useBiometricCredentials } from "@clerk/expo/biometrics";
import { useQuery } from "@tanstack/react-query";
import { Platform } from "react-native";

import { messageFor } from "@/lib/errors";

type Status =
  | { state: "loading" }
  | { state: "on" }
  | { state: "off" }
  | { state: "unavailable"; message: string };

const unavailableMessages: Record<string, string> = {
  environment_unavailable: "Biometric sign-in isn't available in this environment.",
  native_api_disabled: "Biometric sign-in isn't enabled for this app.",
  feature_disabled: "Biometric sign-in is disabled.",
  biometric_authentication_unavailable: "Set up biometrics in your device settings to use this feature.",
  unsupported_platform: "Biometric sign-in isn't supported on this device.",
};

export function useBiometrics() {
  const { getAvailability, enroll, revokeCurrentDeviceCredential } = useBiometricCredentials();
  const label = Platform.OS === "ios" ? "Face ID" : Platform.OS === "android" ? "fingerprint" : "biometrics";

  const availability = useQuery({
    queryKey: ["biometrics"],
    queryFn: async (): Promise<Status> => {
      const { isAvailable, unavailableReason } = await getAvailability();
      if (isAvailable) return { state: "on" };
      const canEnable =
        unavailableReason === "no_local_credential" ||
        unavailableReason === "local_key_missing" ||
        unavailableReason === "server_credential_missing" ||
        unavailableReason === "server_credential_revoked";
      return canEnable
        ? { state: "off" }
        : {
            state: "unavailable",
            message: unavailableMessages[unavailableReason ?? ""] ?? "Biometric sign-in isn't available.",
          };
    },
    retry: false,
  });
  const status: Status = availability.isPending
    ? { state: "loading" }
    : availability.isError
      ? { state: "unavailable", message: messageFor(availability.error) }
      : availability.data;

  return {
    status,
    label,
    refresh: async () => {
      await availability.refetch();
    },
    turnOn: () => enroll({ reason: `Enable ${label} sign-in` }),
    turnOff: () => revokeCurrentDeviceCredential(),
  };
}
