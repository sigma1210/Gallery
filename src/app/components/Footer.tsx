"use client";
import { Button } from "@/components/ui/button";
import { useClerk } from "@clerk/nextjs";

export function SignOutButton() {
  const { signOut } = useClerk();
  return (
    <button onClick={() => signOut({ redirectUrl: "/" })}>Sign out</button>
  );
}

const FOOTER_LINKS = [
  "Meta",
  "About",
  "Blog",
  "Jobs",
  "Help",
  "API",
  "Privacy",
  "Terms",
  "Locations",
  "Instagram Lite",
  "Contact Uploading & Non-Users",
  "Meta Verified",
];

export default function Footer() {
  const { signOut } = useClerk();
  return (
    <footer className="w-full py-6 px-4">
      <div className="max-w-5xl mx-auto flex flex-col items-center gap-3">
        <nav className="flex flex-wrap justify-center gap-x-3 gap-y-1">
          {FOOTER_LINKS.map((link) => (
            <a
              key={link}
              href="#"
              className="text-xs text-zinc-400 hover:underline"
            >
              {link}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3 text-xs text-zinc-400">
          <span>English</span>
          <span>© 2026 Instagram from Meta</span>
        </div>
        <Button onClick={() => signOut({ redirectUrl: "/" })}>Sign out</Button>
      </div>
    </footer>
  );
}
