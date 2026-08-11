import SignupForm from "@/components/SignupForm";

export const metadata = {
  title: "Get Premium — StackPTT",
  description:
    "Create a StackPTT Premium account. Choose how many app users you need and how many months to activate them.",
};

export default async function PremiumSignupPage({ searchParams }) {
  // Pricing tile links here with ?cycle=monthly|annually — pre-select it.
  const params = await searchParams;
  const initialCycle = typeof params?.cycle === "string" ? params.cycle : null;

  return <SignupForm planId="premium" initialCycle={initialCycle} />;
}
