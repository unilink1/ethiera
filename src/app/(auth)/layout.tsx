export const dynamic = "force-dynamic";

import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0A0A0A] px-4">
      <Link
        href="/"
        className="mb-10 font-display text-4xl font-bold tracking-wider text-[#D4A532]"
      >
        ETHIERA
      </Link>
      {children}
    </div>
  );
}
