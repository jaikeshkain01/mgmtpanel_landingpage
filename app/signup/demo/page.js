import SignupForm from "@/components/SignupForm";

export const metadata = {
  title: "Start your free demo — StackPTT",
  description:
    "Create a free StackPTT demo account with up to 5 app users, active for 15 days.",
};

export default function DemoSignupPage() {
  return <SignupForm planId="demo" />;
}
