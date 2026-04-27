"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function VerifyError({
  error: _error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white gap-4 px-4 text-center">
      <h1 className="text-lg font-semibold text-zinc-900">
        Authentication Failed
      </h1>
      <p className="text-sm text-zinc-500 max-w-xs">
        Something went wrong while signing you in.
        <br />
        Please try again.
      </p>
      <div className="flex gap-3">
        <Button
          variant="outline"
          onClick={unstable_retry}
        >
          Try again
        </Button>
        <Button asChild className="bg-[#0095F6] hover:bg-[#1877F2] text-white">
          <Link href="/">Return to Sign In</Link>
        </Button>
      </div>
    </div>
  );
}
