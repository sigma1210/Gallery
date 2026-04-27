import Image from "next/image";
import { Separator } from "@/components/ui/separator";
import SignInForm from "@/app/(auth)/components/SignInForm";

export default function LandingPage() {
  return (
    <>
      <div className="flex-1 flex items-center justify-center px-8 py-12">
        <div className="flex items-center gap-10 w-full max-w-4xl">
          {/* Left section */}
          <div className="flex flex-col gap-5 flex-1">
            <Image
              src="/assets/logo.svg"
              alt="Instagram"
              width={52}
              height={52}
              className="object-contain"
            />
            <h1 className="text-3xl font-semibold leading-snug max-w-xs">
              See everyday moments from your{" "}
              <span className="text-[#e2004d]">close friends.</span>
            </h1>
            <Image
              src="/assets/branding-image.png"
              alt="Instagram app"
              width={420}
              height={320}
              style={{ height: "auto" }}
              className="-ml-2"
              priority
            />
          </div>

          {/* Vertical separator */}
          <Separator orientation="vertical" className="self-stretch h-auto" />

          {/* Right section */}
          <div className="flex items-center justify-center">
            <SignInForm />
          </div>
        </div>
      </div>

      <Separator />
    </>
  );
}
