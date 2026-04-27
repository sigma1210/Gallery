"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSignIn } from "@clerk/nextjs";
import { useForm } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  signInSchema,
  type SignInType,
  verificationCodeSchema,
  type VerificationCodeType,
} from "../validations/SignIn";

function FacebookIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M18 9a9 9 0 1 0-10.406 8.892V11.64H5.348V9h2.246V7.017c0-2.22 1.32-3.446 3.344-3.446.969 0 1.982.173 1.982.173v2.18h-1.116c-1.1 0-1.443.684-1.443 1.385V9h2.453l-.392 2.64h-2.06v6.252A9.003 9.003 0 0 0 18 9Z"
        fill="#1877F2"
      />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
      <path
        d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908C16.658 14.013 17.64 11.705 17.64 9.2Z"
        fill="#4285F4"
      />
      <path
        d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z"
        fill="#34A853"
      />
      <path
        d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z"
        fill="#FBBC05"
      />
      <path
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 6.29C4.672 4.163 6.656 3.58 9 3.58Z"
        fill="#EA4335"
      />
    </svg>
  );
}

export default function SignInForm() {
  const router = useRouter();
  const { signIn, fetchStatus, errors } = useSignIn();

  const [showVerification, setShowVerification] = useState(false);

  const form = useForm<SignInType>({
    resolver: standardSchemaResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  const verificationForm = useForm<VerificationCodeType>({
    resolver: standardSchemaResolver(verificationCodeSchema),
    defaultValues: { code: "" },
  });

  const isFetching = fetchStatus === "fetching";

  async function onSubmit(data: SignInType) {
    if (!signIn) return;

    const { error: identifierError } = await signIn.create({
      identifier: data.email,
    });
    if (identifierError) return;

    const { error: passwordError } = await signIn.password({
      password: data.password,
    });
    if (passwordError) return;

    if (signIn.status === "complete") {
      await signIn.finalize();
      router.push("/feed");
    } else if (signIn.status === "needs_second_factor") {
      await signIn.mfa.sendEmailCode();
      setShowVerification(true);
    }
  }

  async function onVerify(data: VerificationCodeType) {
    if (!signIn) return;

    const { error } = await signIn.mfa.verifyEmailCode({ code: data.code });
    if (error) return;

    if (signIn.status === "complete") {
      await signIn.finalize();
      router.push("/feed");
    }
  }

  async function handleOAuth(strategy: "oauth_google" | "oauth_facebook") {
    if (!signIn) return;
    await signIn.sso({
      strategy,
      redirectCallbackUrl: `${window.location.origin}/verify`,
      redirectUrl: "/feed",
    });
  }

  if (showVerification) {
    return (
      <div className="w-full max-w-87.5 border border-zinc-300 bg-white px-10 py-8 flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-base font-semibold">Enter your verification code</h1>
          <p className="text-sm text-zinc-500">
            We sent a code to your email.
          </p>
        </div>

        <form
          onSubmit={verificationForm.handleSubmit(onVerify)}
          className="flex flex-col gap-2"
        >
          <Input
            placeholder="Verification code"
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-invalid={
              !!verificationForm.formState.errors.code ||
              !!errors.fields.code
            }
            {...verificationForm.register("code")}
          />
          {(verificationForm.formState.errors.code || errors.fields.code) && (
            <p className="text-xs text-red-500">
              {verificationForm.formState.errors.code?.message ??
                (errors.fields.code?.longMessage || errors.fields.code?.message)}
            </p>
          )}
          {errors.global && errors.global.length > 0 && (
            <p className="text-xs text-red-500 text-center">
              {errors.global[0].longMessage ?? errors.global[0].message}
            </p>
          )}
          <Button
            type="submit"
            className="w-full bg-[#0095F6] hover:bg-[#1877F2] text-white"
            disabled={isFetching}
          >
            {isFetching ? "Verifying..." : "Verify"}
          </Button>
        </form>

        <Button
          variant="link"
          className="text-sm text-zinc-600 p-0 h-auto mx-auto"
          onClick={() => setShowVerification(false)}
        >
          ← Back to sign in
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-87.5 border border-zinc-300 bg-white px-10 py-8 flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Log into Instagram</h1>

      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col gap-2"
      >
        <Input
          placeholder="Email"
          type="email"
          autoComplete="email"
          aria-invalid={
            !!form.formState.errors.email || !!errors.fields.identifier
          }
          {...form.register("email")}
        />
        {(form.formState.errors.email || errors.fields.identifier) && (
          <p className="text-xs text-red-500">
            {form.formState.errors.email?.message ??
              (errors.fields.identifier?.longMessage ||
                errors.fields.identifier?.message)}
          </p>
        )}

        <Input
          placeholder="Password"
          type="password"
          autoComplete="current-password"
          aria-invalid={
            !!form.formState.errors.password || !!errors.fields.password
          }
          {...form.register("password")}
        />
        {(form.formState.errors.password || errors.fields.password) && (
          <p className="text-xs text-red-500">
            {form.formState.errors.password?.message ??
              (errors.fields.password?.longMessage ||
                errors.fields.password?.message)}
          </p>
        )}

        {errors.global && errors.global.length > 0 && (
          <p className="text-xs text-red-500 text-center">
            {errors.global[0].longMessage ?? errors.global[0].message}
          </p>
        )}

        <Button
          type="submit"
          className="w-full mt-1 bg-[#0095F6] hover:bg-[#1877F2] text-white"
          disabled={isFetching || !signIn}
        >
          {isFetching ? "Logging in..." : "Log in"}
        </Button>
      </form>

      <Button variant="link" className="text-xs text-zinc-500 mx-auto p-0 h-auto">
        Forgot password?
      </Button>

      <div className="flex items-center gap-3">
        <Separator className="flex-1" />
        <span className="text-xs font-semibold text-zinc-400 tracking-widest">
          OR
        </span>
        <Separator className="flex-1" />
      </div>

      <div className="flex flex-col gap-2">
        <Button
          type="button"
          variant="ghost"
          className="w-full gap-2 text-sm font-semibold text-[#1877F2] hover:text-[#1877F2]"
          onClick={() => handleOAuth("oauth_facebook")}
        >
          <FacebookIcon />
          Login with Facebook
        </Button>

        <Button
          type="button"
          variant="ghost"
          className="w-full gap-2 text-sm font-semibold text-zinc-700"
          onClick={() => handleOAuth("oauth_google")}
        >
          <GoogleIcon />
          Login with Google
        </Button>
      </div>

      <Separator />

      <div className="flex justify-center">
        <Button
          variant="link"
          asChild
          className="text-sm font-semibold text-[#0095F6] p-0 h-auto"
        >
          <Link href="/sign-up">Create new account</Link>
        </Button>
      </div>

      <div className="flex justify-center items-center gap-1.5">
        <span className="text-xs text-zinc-400">from</span>
        <Image
          src="/assets/meta-logo-3.png"
          alt="Meta"
          width={42}
          height={13}
          style={{ height: "auto" }}
          className="object-contain"
        />
        <span className="text-xs text-zinc-400">Meta</span>
      </div>
    </div>
  );
}
