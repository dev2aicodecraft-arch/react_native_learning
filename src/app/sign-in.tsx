import { isClerkAPIResponseError, useSignIn, useSignUp } from "@clerk/expo";
import { useBiometricCredentials } from "@clerk/expo/biometrics";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Avatar } from "@/components/avatar";
import { CodeInput } from "@/components/code-input";
import { Wordmark } from "@/components/wordmark";
import colors from "@/constants/colors";
import {
  getBiometricUser,
  getBiometryLabel,
  isCanceled,
  type BiometricUser,
} from "@/lib/biometrics";
import { messageFor } from "@/lib/errors";

const field = "gap-1 rounded-button bg-card px-3.5 py-2.5";
const desktopField =
  "gap-1 rounded-button border border-line bg-card px-3.5 py-2.5";
const input =
  "min-h-6 p-0 text-base tracking-normal text-ink border-none  outline-none";
const DESKTOP_MIN_WIDTH = 768;

function AuthFrame({
  isDesktop,
  minHeight,
  insets,
  centered,
  children,
}: {
  isDesktop: boolean;
  minHeight: number;
  insets: { top: number; bottom: number };
  centered?: boolean;
  children: ReactNode;
}) {
  if (isDesktop) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-8 py-10">
        <View
          className={`w-full max-w-[560px] gap-4 rounded-[8px] border border-line bg-card px-12 ${
            centered
              ? "items-center justify-center py-16"
              : "justify-start pb-16 pt-20"
          }`}
          style={{ minHeight }}
        >
          {children}
        </View>
      </View>
    );
  }

  return (
    <View
      className={`flex-1 bg-background px-7 ${
        centered
          ? "items-center justify-center gap-[18px]"
          : "justify-center gap-4"
      }`}
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom + 16 }}
    >
      {children}
    </View>
  );
}

// One screen for both sign in and sign up: try to sign in with the email,
// and if there's no account yet, ask for a name and sign up instead. Either way Clerk emails a 6-digit code.
// If biometric sign-in is on for this phone, it opens on a "Welcome back" step instead.
type Step = "biometric" | "email" | "name" | "code";

function isMissingAccount(error: unknown) {
  if (!error) return false;

  if (isClerkAPIResponseError(error)) {
    return error.errors.some(
      (item) => item.code === "form_identifier_not_found",
    );
  }

  return Boolean(
    error &&
    typeof error === "object" &&
    "code" in error &&
    error.code === "form_identifier_not_found",
  );
}

export default function SignIn() {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const isDesktop = Platform.OS === "web" && width >= DESKTOP_MIN_WIDTH;
  const fieldClass = isDesktop ? desktopField : field;
  const cardMinHeight = Math.min(460, Math.max(420, height - 80));
  const { signIn } = useSignIn();
  const { signUp } = useSignUp();
  const { getAvailability, signIn: biometricSignIn } =
    useBiometricCredentials();

  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<Step>("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [biometric, setBiometric] = useState<{
    user: BiometricUser | null;
    label: string;
  } | null>(null);

  const emailAddress = email.trim();
  // Only a new email goes through the name step, so a name means we're signing up
  const isSignUp = firstName.trim() !== "";

  useEffect(() => {
    const checkBiometrics = async () => {
      try {
        const { isAvailable } = await getAvailability();
        if (!isAvailable) return;
        setBiometric({
          user: await getBiometricUser(),
          label: await getBiometryLabel(),
        });
        setStep("biometric");
      } catch {}
    };
    checkBiometrics();
  }, [getAvailability]);

  const finishOptions = {
    navigate: () => router.replace("/"),
  };

  // Spinner on and old error cleared; anything a step throws shows under the form
  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      if (!isCanceled(e)) setError(messageFor(e));
    } finally {
      setBusy(false);
    }
  };

  const sendCode = () =>
    run(async () => {
      if (!emailAddress) throw new Error("Enter your email.");
      const { error: sendError } = await signIn.emailCode.sendCode({
        emailAddress,
      });
      // Existing account: Clerk returns error: null, so go to the code step
      if (!sendError) {
        setStep("code");
        return;
      }
      // New email: ask for their name before creating the account
      if (isMissingAccount(sendError)) return setStep("name");
      throw sendError;
    });

  const createAccount = () =>
    run(async () => {
      if (!firstName.trim() || !lastName.trim())
        throw new Error("Enter your first and last name.");
      // Needs "First and last name" turned on in the Clerk dashboard (User & authentication)
      const { error: createError } = await signUp.create({
        emailAddress,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      });
      if (createError) throw createError;
      const { error: sendError } = await signUp.verifications.sendEmailCode();
      if (sendError) throw sendError;
      setStep("code");
    });

  // Takes the code as an argument because CodeInput calls this before the `code` state has updated
  const verify = (value = code) => {
    if (value.length < 6 || busy) return;
    return run(async () => {
      if (isSignUp) {
        const { error: verifyError } =
          await signUp.verifications.verifyEmailCode({ code: value });
        if (verifyError) throw verifyError;
        if (signUp.status !== "complete") {
          throw new Error(
            "Sign-up needs more details. Check the required fields.",
          );
        }
        const { error: finalizeError } = await signUp.finalize(finishOptions);
        if (finalizeError) throw finalizeError;
      } else {
        const { error: verifyError } = await signIn.emailCode.verifyCode({
          code: value,
        });
        if (verifyError) throw verifyError;
        if (signIn.status !== "complete")
          throw new Error(
            "This account needs another sign-in step we don't support yet.",
          );
        const { error: finalizeError } = await signIn.finalize(finishOptions);
        if (finalizeError) throw finalizeError;
      }
    });
  };

  const signInWithBiometrics = () =>
    run(async () => {
      const result = await biometricSignIn({ reason: "Sign in to Timbr" });
      if (result.status !== "complete" || !result.createdSessionId) {
        throw new Error(
          "This account needs another sign-in step. Use your email instead.",
        );
      }
      // Stack.Protected in the root layout swaps to the tabs once the session is active
      await result.setActive({ session: result.createdSessionId });
    });

  const startOver = () => {
    setStep("email");
    setFirstName("");
    setLastName("");
    setCode("");
    setError(null);
  };

  if (step === "biometric") {
    const user = biometric?.user;
    const name = user?.firstName || user?.email.split("@")[0];
    const biometryLabel = biometric?.label ?? "Face ID";
    return (
      <AuthFrame
        isDesktop={isDesktop}
        minHeight={cardMinHeight}
        insets={insets}
        centered
      >
        <Avatar name={name ?? "T"} imageUrl={user?.imageUrl} size={92} />
        <View className="items-center gap-1.5">
          <Text className="text-center text-[32px] font-extrabold leading-[36px] tracking-[-0.6px] text-ink">
            Welcome back{name ? `,\n${name}` : ""}
          </Text>
          {user?.email && (
            <Text className="text-sm text-muted">{user.email}</Text>
          )}
        </View>
        <SymbolView
          name={{
            ios: biometryLabel === "Touch ID" ? "touchid" : "faceid",
            android: "fingerprint",
            web: "fingerprint",
          }}
          size={84}
          tintColor={colors.accent}
          style={{ marginVertical: 8 }}
        />
        {error && (
          <Text className="text-center text-sm text-danger">{error}</Text>
        )}
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={signInWithBiometrics}
          className="h-[52px] self-stretch items-center justify-center rounded-button bg-button active:opacity-80"
        >
          {busy ? (
            <ActivityIndicator color={colors["on-button"]} />
          ) : (
            <Text className="text-base font-bold text-on-button">
              Sign in with {biometryLabel}
            </Text>
          )}
        </Pressable>
        <Pressable accessibilityRole="button" onPress={startOver} hitSlop={8}>
          <Text className="text-[15px] font-bold text-accent">
            Use email instead
          </Text>
        </Pressable>
      </AuthFrame>
    );
  }

  const submit = { email: sendCode, name: createAccount, code: () => verify() }[
    step
  ];

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <AuthFrame
        isDesktop={isDesktop}
        minHeight={cardMinHeight}
        insets={insets}
      >
        <View className="mb-2 gap-3">
          <Wordmark height={35} color={colors.header} />
          <Text className="text-[17px] text-muted">
            Your ideas, voiced in minutes.
          </Text>
        </View>

        {step === "email" && (
          <View className={fieldClass}>
            <Text className="text-[13px] text-muted">Email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor={colors.muted}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              textContentType="emailAddress"
              returnKeyType="go"
              onSubmitEditing={sendCode}
              className={input}
            />
          </View>
        )}

        {step === "name" && (
          <>
            <View>
              <Text className="mb-0.5 text-xl font-bold text-ink">
                Create your account
              </Text>
              <Text className="text-[13px] text-muted">{emailAddress}</Text>
            </View>
            <View className="flex-row gap-2.5">
              <View className={`${fieldClass} flex-1`}>
                <Text className="text-[13px] text-muted">First name</Text>
                <TextInput
                  value={firstName}
                  onChangeText={setFirstName}
                  autoCapitalize="words"
                  autoComplete="given-name"
                  textContentType="givenName"
                  autoFocus
                  returnKeyType="next"
                  className={input}
                />
              </View>
              <View className={`${fieldClass} flex-1`}>
                <Text className="text-[13px] text-muted">Last name</Text>
                <TextInput
                  value={lastName}
                  onChangeText={setLastName}
                  autoCapitalize="words"
                  autoComplete="family-name"
                  textContentType="familyName"
                  returnKeyType="go"
                  onSubmitEditing={createAccount}
                  className={input}
                />
              </View>
            </View>
          </>
        )}

        {step === "code" && (
          <View className="gap-2.5">
            <Text className="text-[13px] text-muted">
              Code sent to {emailAddress}
            </Text>
            {/* Verifies on its own once all 6 digits are in */}
            <CodeInput
              value={code}
              onChangeText={setCode}
              onComplete={verify}
            />
          </View>
        )}

        {error && <Text className="text-sm text-danger">{error}</Text>}

        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={submit}
          className={`h-[52px] items-center justify-center rounded-button bg-button active:opacity-80 ${busy ? "opacity-80" : ""}`}
        >
          {busy ? (
            <ActivityIndicator color={colors["on-button"]} />
          ) : (
            <Text className="text-base font-bold text-on-button">
              {step === "code" ? "Verify" : "Continue"}
            </Text>
          )}
        </Pressable>

        {step === "email" ? (
          <Text className="text-center text-[13px] text-muted">
            We&apos;ll email you a 6-digit code
          </Text>
        ) : (
          <Pressable accessibilityRole="button" onPress={startOver} hitSlop={8}>
            <Text className="text-center text-[15px] font-bold text-accent">
              Use a different email
            </Text>
          </Pressable>
        )}
      </AuthFrame>
    </KeyboardAvoidingView>
  );
}