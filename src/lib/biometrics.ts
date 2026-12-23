import { isBiometricCredentialError } from "@clerk/expo";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const askedKey = (userId: string) => `timbr.biometrics-asked.${userId}`;

export const wasAskedToEnable = async (userId: string) => {
  try {
    return (await SecureStore.getItemAsync(askedKey(userId))) === "yes";
  } catch {
    return true;
  }
};
export const markAskedToEnable = async (userId: string) => {
  try {
    await SecureStore.setItemAsync(askedKey(userId), "yes");
  } catch {
    // Web and some Expo Go sessions can't persist this flag
  }
};

export type BiometricUser = {
  firstName?: string | null;
  email: string;
  imageUrl?: string | null;
};

export async function getBiometricUser(): Promise<BiometricUser | null> {
  // Clerk stores the credential on device, but not a profile snapshot for this screen.
  return null;
}

export async function getBiometryLabel() {
  if (Platform.OS === "ios") return "Face ID";
  if (Platform.OS === "android") return "fingerprint";
  return "biometrics";
}

export function isCanceled(error: unknown) {
  return isBiometricCredentialError(error) && error.code === "biometric_authentication_canceled";
}
