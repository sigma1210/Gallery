"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white gap-6 px-4">
      <Image
        src="/assets/logo.svg"
        alt="Instagram"
        width={180}
        height={65}
        priority
      />
      <div className="flex flex-col items-center gap-2 text-center">
        <p className="text-sm text-zinc-600">
          Sorry, something went wrong. Please try again.
        </p>
        {error.digest && (
          <p className="text-xs text-zinc-400">Error ID: {error.digest}</p>
        )}
      </div>
      <Button onClick={unstable_retry}>Try again</Button>
    </div>
  );
}
