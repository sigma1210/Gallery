"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSignUp } from "@clerk/nextjs";
import { useForm } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  signUpSchema,
  type SignUpType,
  verificationCodeSchema,
  type VerificationCodeType,
} from "../validations/SignUp";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1));

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 120 }, (_, i) => String(currentYear - i));

export default function SignUpForm() {
  const router = useRouter();
  const { signUp, fetchStatus, errors } = useSignUp();
  const [showVerification, setShowVerification] = useState(false);

  const form = useForm<SignUpType>({
    resolver: standardSchemaResolver(signUpSchema),
    defaultValues: {
      email: "", password: "", name: "", username: "",
      month: "", day: "", year: "",
    },
  });

  const verificationForm = useForm<VerificationCodeType>({
    resolver: standardSchemaResolver(verificationCodeSchema),
    defaultValues: { code: "" },
  });

  const isFetching = fetchStatus === "fetching";

  async function onSubmit(data: SignUpType) {
    if (!signUp) return;

    const monthIndex = MONTHS.indexOf(data.month) + 1;
    const birthday = format(
      new Date(Number(data.year), monthIndex - 1, Number(data.day)),
      "yyyy-MM-dd"
    );

    const nameParts = data.name.trim().split(/\s+/);
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(" ") || undefined;

    const { error } = await signUp.create({
      emailAddress: data.email,
      password: data.password,
      firstName,
      lastName,
      username: data.username,
      unsafeMetadata: { birthday },
    });

    if (error) return;

    if (signUp.status === "complete") {
      await signUp.finalize();
      router.push("/feed");
    } else if (signUp.status === "missing_requirements") {
      const { error: sendError } = await signUp.verifications.sendEmailCode();
      if (!sendError) setShowVerification(true);
    }
  }

  async function onVerify(data: VerificationCodeType) {
    if (!signUp) return;

    const { error } = await signUp.verifications.verifyEmailCode({ code: data.code });
    if (error) return;

    if (signUp.status === "complete") {
      await signUp.finalize();
      router.push("/feed");
    }
  }

  if (showVerification) {
    return (
      <div className="w-full max-w-md bg-white border border-zinc-200 px-8 py-8 flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-base font-semibold">Enter your verification code</h1>
          <p className="text-sm text-zinc-500">We sent a code to your email.</p>
        </div>

        <form onSubmit={verificationForm.handleSubmit(onVerify)} className="flex flex-col gap-3">
          <Input
            placeholder="Verification code"
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-invalid={!!verificationForm.formState.errors.code || !!errors.fields.code}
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
            className="w-full bg-[#0095F6] hover:bg-[#1877F2] text-white rounded-full"
            disabled={isFetching}
          >
            {isFetching ? "Verifying..." : "Verify email"}
          </Button>
        </form>

        <Button
          variant="link"
          className="text-sm text-zinc-600 p-0 h-auto mx-auto"
          onClick={() => setShowVerification(false)}
        >
          ← Back
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md bg-white border border-zinc-200 px-8 py-8 flex flex-col gap-4">
      {/* Header */}
      <Button
        variant="ghost"
        size="sm"
        className="w-fit p-0 h-auto text-zinc-600 hover:text-zinc-900 -ml-1"
        asChild
      >
        <Link href="/">‹</Link>
      </Button>

      <div className="flex items-center gap-1.5">
        <Image
          src="/assets/meta-logo-3.png"
          alt="Meta"
          width={16}
          height={16}
          style={{ height: "auto" }}
        />
        <span className="text-sm font-semibold text-zinc-700">Meta</span>
      </div>

      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-zinc-900">Get started on Instagram</h1>
        <p className="text-sm text-zinc-500">Sign up to see photos and videos from your friends.</p>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {/* Email */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-zinc-800">Mobile number or email</label>
          <Input
            placeholder="Email"
            type="email"
            autoComplete="email"
            aria-invalid={!!form.formState.errors.email || !!errors.fields.emailAddress}
            {...form.register("email")}
          />
          {(form.formState.errors.email || errors.fields.emailAddress) && (
            <p className="text-xs text-red-500">
              {form.formState.errors.email?.message ??
                (errors.fields.emailAddress?.longMessage || errors.fields.emailAddress?.message)}
            </p>
          )}
          <p className="text-xs text-zinc-500">
            You may receive notifications from us.{" "}
            <span className="text-[#0095F6] font-medium cursor-pointer">
              Learn why we ask for your contact information
            </span>
          </p>
        </div>

        {/* Password */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-zinc-800">Password</label>
          <Input
            placeholder="Password"
            type="password"
            autoComplete="new-password"
            aria-invalid={!!form.formState.errors.password || !!errors.fields.password}
            {...form.register("password")}
          />
          {(form.formState.errors.password || errors.fields.password) && (
            <p className="text-xs text-red-500">
              {form.formState.errors.password?.message ??
                (errors.fields.password?.longMessage || errors.fields.password?.message)}
            </p>
          )}
        </div>

        {/* Birthday */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-1">
            <label className="text-sm font-semibold text-zinc-800">Birthday</label>
            <span className="text-zinc-400 text-xs border border-zinc-400 rounded-full w-4 h-4 flex items-center justify-center leading-none">
              ?
            </span>
          </div>
          <div className="flex gap-2">
            <Select
              onValueChange={(v) => form.setValue("month", v, { shouldValidate: true })}
            >
              <SelectTrigger
                className="flex-1"
                aria-invalid={!!form.formState.errors.month}
              >
                <SelectValue placeholder="Month" />
              </SelectTrigger>
              <SelectContent>
                {MONTHS.map((m) => (
                  <SelectItem key={m} value={m}>{m}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              onValueChange={(v) => form.setValue("day", v, { shouldValidate: true })}
            >
              <SelectTrigger
                className="flex-1"
                aria-invalid={!!form.formState.errors.day}
              >
                <SelectValue placeholder="Day" />
              </SelectTrigger>
              <SelectContent>
                {DAYS.map((d) => (
                  <SelectItem key={d} value={d}>{d}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              onValueChange={(v) => form.setValue("year", v, { shouldValidate: true })}
            >
              <SelectTrigger
                className="flex-1"
                aria-invalid={!!form.formState.errors.year}
              >
                <SelectValue placeholder="Year" />
              </SelectTrigger>
              <SelectContent>
                {YEARS.map((y) => (
                  <SelectItem key={y} value={y}>{y}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {(form.formState.errors.month || form.formState.errors.day || form.formState.errors.year) && (
            <p className="text-xs text-red-500">Please select a valid birthday</p>
          )}
        </div>

        {/* Name */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-zinc-800">Name</label>
          <Input
            placeholder="Full name"
            autoComplete="name"
            aria-invalid={!!form.formState.errors.name}
            {...form.register("name")}
          />
          {form.formState.errors.name && (
            <p className="text-xs text-red-500">{form.formState.errors.name.message}</p>
          )}
        </div>

        {/* Username */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-zinc-800">Username</label>
          <Input
            placeholder="Username"
            autoComplete="username"
            aria-invalid={!!form.formState.errors.username || !!errors.fields.username}
            {...form.register("username")}
          />
          {(form.formState.errors.username || errors.fields.username) && (
            <p className="text-xs text-red-500">
              {form.formState.errors.username?.message ??
                (errors.fields.username?.longMessage || errors.fields.username?.message)}
            </p>
          )}
        </div>

        {/* Legal */}
        <div className="flex flex-col gap-2 text-xs text-zinc-500">
          <p>
            People who use our service may have uploaded your contact information to Instagram.{" "}
            <span className="text-[#0095F6] font-medium cursor-pointer">Learn more.</span>
          </p>
          <p>
            By tapping Submit, you agree to create an account and to Instagram&apos;s{" "}
            <span className="text-[#0095F6] font-medium cursor-pointer">Terms</span>,{" "}
            <span className="text-[#0095F6] font-medium cursor-pointer">Privacy Policy</span>{" "}
            and{" "}
            <span className="text-[#0095F6] font-medium cursor-pointer">Cookies Policy</span>.
          </p>
          <p>
            The{" "}
            <span className="text-[#0095F6] font-medium cursor-pointer">Privacy Policy</span>{" "}
            describes the ways we can use the information we collect when you create an account.
            We use this information to provide, personalize and improve our products, including ads.
          </p>
        </div>

        {errors.global && errors.global.length > 0 && (
          <p className="text-xs text-red-500 text-center">
            {errors.global[0].longMessage ?? errors.global[0].message}
          </p>
        )}

        <div id="clerk-captcha" />

        <Button
          type="submit"
          className="w-full bg-[#0095F6] hover:bg-[#1877F2] text-white rounded-full font-semibold"
          disabled={isFetching || !signUp}
        >
          {isFetching ? "Creating account..." : "Submit"}
        </Button>

        <Button
          type="button"
          variant="outline"
          className="w-full rounded-full font-semibold"
          asChild
        >
          <Link href="/">I already have an account</Link>
        </Button>
      </form>
    </div>
  );
}
