import { isClerkAPIResponseError } from "@clerk/expo";

export function messageFor(error: unknown) {
  if (isClerkAPIResponseError(error)) {
    return error.errors[0]?.longMessage || error.errors[0]?.message || error.message;
  }

  if (error && typeof error === "object") {
    if ("longMessage" in error && typeof error.longMessage === "string" && error.longMessage) {
      return error.longMessage;
    }
    if ("message" in error && typeof error.message === "string" && error.message) {
      return error.message;
    }
  }

  return "Something went wrong. Try again.";
}
