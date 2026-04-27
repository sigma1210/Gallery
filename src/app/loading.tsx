import Image from "next/image";

export default function Loading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white gap-3">
      <Image
        src="/assets/logo.svg"
        alt="Instagram"
        width={220}
        height={80}
        priority
      />
      <div className="flex items-center gap-1.5">
        <span className="text-sm text-zinc-500">from</span>
        <Image
          src="/assets/meta-logo-3.png"
          alt="Meta"
          width={52}
          height={16}
          className="object-contain"
        />
        <span className="text-sm text-zinc-500">Meta</span>
      </div>
    </div>
  );
}
