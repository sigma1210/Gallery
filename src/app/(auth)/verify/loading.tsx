export default function VerifyLoading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white gap-2">
      <p className="text-sm font-medium text-zinc-800">Authenticating...</p>
      <p className="text-xs text-zinc-400">
        Please wait while we securely sign you in.
      </p>
    </div>
  );
}
