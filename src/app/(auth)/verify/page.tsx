import { AuthenticateWithRedirectCallback } from "@clerk/nextjs";

export default function VerifyPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white gap-4">
      <p className="text-sm text-zinc-500">Authenticating...</p>
      <div id="clerk-captcha" />
      <AuthenticateWithRedirectCallback
        signInFallbackRedirectUrl="/feed"
        signUpFallbackRedirectUrl="/feed"
      />
    </div>
  );
}
