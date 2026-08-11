import Image from "next/image";
import { SUPPORT_EMAIL, PANEL_URL } from "@/lib/config";

export default function Footer() {
  return (
    <footer className="bg-dark-2 text-white/70">
      <div className="mx-auto max-w-6xl px-5 py-12">
        <div
          data-reveal
          className="flex flex-col items-center justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-start"
        >
          <div className="text-center md:text-left">
            <Image
              src="/stack_logo_white.png"
              alt="StackPTT"
              width={150}
              height={40}
              className="mx-auto h-9 w-auto md:mx-0"
            />
            <p className="mt-3 max-w-xs text-sm leading-relaxed">
              The management panel for your push-to-talk fleet — provisioning,
              calling, tracking and control in one place.
            </p>
          </div>

          <div className="flex gap-12 text-sm">
            <div className="flex flex-col gap-2">
              <span className="font-bold text-white">Product</span>
              <a href="#features" className="hover:text-accent">
                Features
              </a>
              <a href="#pricing" className="hover:text-accent">
                Pricing
              </a>
              <a href="#faq" className="hover:text-accent">
                FAQ
              </a>
            </div>
            <div className="flex flex-col gap-2">
              <span className="font-bold text-white">Account</span>
              <a href={PANEL_URL} className="hover:text-accent">
                Log in
              </a>
              <a href={`mailto:${SUPPORT_EMAIL}`} className="hover:text-accent">
                Support
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 pt-6 text-xs md:flex-row">
          <p>
            © {new Date().getFullYear()} StackIOT Technologies Pvt Ltd. All
            rights reserved.
          </p>
          <p>StackPTT Management Panel</p>
        </div>
      </div>
    </footer>
  );
}
