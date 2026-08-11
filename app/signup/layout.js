import Image from "next/image";
import Link from "next/link";

/**
 * Shared chrome for the dedicated signup pages (/signup/demo, /signup/premium).
 * A minimal top bar with the logo (links home) over the panel navy — no
 * marketing navbar, keeping the focus on the form.
 */
export default function SignupLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <header className="bg-dark">
        <div className="mx-auto flex max-w-5xl items-center px-5 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/stack_logo_white.png"
              alt="StackPTT"
              width={148}
              height={40}
              priority
              className="h-8 w-auto"
            />
            <span className="sr-only">StackPTT Management Panel — home</span>
          </Link>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center">{children}</main>
    </div>
  );
}
