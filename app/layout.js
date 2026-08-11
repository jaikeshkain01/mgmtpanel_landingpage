// Self-hosted Nunito (matches the panel's global.css font). Uses the
// @fontsource variable package so the build works offline / behind a proxy
// rather than fetching from Google Fonts at build time.
import "@fontsource-variable/nunito";
import "./globals.css";

export const metadata = {
  title: "StackPTT Management Panel — Push-to-Talk for Teams",
  description:
    "Provision and manage your StackPTT push-to-talk fleet. Start a free demo with up to 5 app users, or go Premium and choose exactly how many you need.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
