import { DEMO_MAX_APP_USERS, DEMO_APP_USER_DAYS } from "@/lib/plans";

const FAQS = [
  {
    q: "What's the difference between the Demo and Premium plans?",
    a: `The Demo is free and lets you provision up to ${DEMO_MAX_APP_USERS} app users so you can evaluate the full panel; demo app users stay active for ${DEMO_APP_USER_DAYS} days. Premium is a monthly subscription — you choose exactly how many app users you need and how many months to activate them for, and you unlock encryption, geo-fencing and priority support.`,
  },
  {
    q: "How does Premium billing and expiry work?",
    a: "Premium is billed monthly, per app user. Your app users are activated for the number of months you purchase and stay active while the subscription is renewed each month. If the plan isn't renewed, the app users expire at the end of the paid period.",
  },
  {
    q: `Do demo app users really expire after ${DEMO_APP_USER_DAYS} days?`,
    a: `Yes. On the free Demo, each app user is active for ${DEMO_APP_USER_DAYS} days from creation. Upgrade to Premium any time to keep app users active on a monthly subscription.`,
  },
  {
    q: "How are app users created?",
    a: "App users are scoped to your company. When you sign up we generate usernames from your company name (for example, acme_corp_1, acme_corp_2), and you finish provisioning them and assign talkgroups from the management panel.",
  },
  {
    q: "Can I upgrade from Demo to Premium later?",
    a: "Yes. Start on the Demo, and when you're ready, upgrade to Premium from inside the panel and add as many app users as you need.",
  },
  {
    q: "What do I need to sign up?",
    a: "Just your work email, a username, your company name and a password. A contact number is optional.",
  },
];

export default function Faq() {
  return (
    <section id="faq" className="bg-surface py-20 md:py-28">
      <div className="mx-auto max-w-3xl px-5">
        <div className="text-center">
          <span
            data-reveal
            className="text-sm font-extrabold uppercase tracking-widest text-primary"
          >
            Questions
          </span>
          <h2
            data-reveal
            style={{ "--reveal-delay": "80ms" }}
            className="mt-3 text-3xl font-extrabold tracking-tight text-dark md:text-4xl"
          >
            Frequently asked
          </h2>
        </div>

        <div className="mt-10 space-y-3">
          {FAQS.map((item, i) => (
            <details
              key={item.q}
              data-reveal
              style={{ "--reveal-delay": `${i * 60}ms` }}
              className="group rounded-xl border border-border bg-white px-5 py-4 transition-all duration-300 hover:border-primary/30 open:border-primary/30 open:shadow-md open:shadow-primary/5"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between text-base font-bold text-dark">
                {item.q}
                <span className="ml-4 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg leading-none text-primary transition-transform duration-300 group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
