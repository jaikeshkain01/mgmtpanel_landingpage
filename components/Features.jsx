import {
  RadioIcon,
  ShieldIcon,
  MapPinIcon,
  UsersIcon,
  ChatIcon,
  GaugeIcon,
} from "./Icons";
import TiltCard from "./TiltCard";

/*
  Feature set mirrors the capability flags the panel actually tracks
  (user_features table: grp_call, enc, priv_call, live_gps, geo_fence, chat)
  plus the management/dashboard layer.
*/
const FEATURES = [
  {
    icon: RadioIcon,
    title: "Group & private calling",
    desc: "Instant one-to-many talkgroups and one-to-one private calls across every app user and radio.",
  },
  {
    icon: ShieldIcon,
    title: "Encryption & privacy",
    desc: "End-to-end encrypted voice and privacy controls you can toggle per user, per feature.",
  },
  {
    icon: MapPinIcon,
    title: "Live GPS & geo-fencing",
    desc: "See your fleet on a live map and draw geo-fences to get alerted when users enter or leave zones.",
  },
  {
    icon: UsersIcon,
    title: "App user provisioning",
    desc: "Create app users under your company in seconds — names are scoped to your company automatically.",
  },
  {
    icon: ChatIcon,
    title: "Text & media chat",
    desc: "Keep teams in sync with text, images and location messages alongside voice.",
  },
  {
    icon: GaugeIcon,
    title: "Dashboards & activity logs",
    desc: "License balances, active/expired counts and full activity logs from a single admin dashboard.",
  },
];

export default function Features() {
  return (
    <section id="features" className="bg-surface py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <div className="mx-auto max-w-2xl text-center">
          <span
            data-reveal
            className="text-sm font-extrabold uppercase tracking-widest text-primary"
          >
            Everything you need
          </span>
          <h2
            data-reveal
            style={{ "--reveal-delay": "80ms" }}
            className="mt-3 text-3xl font-extrabold tracking-tight text-dark md:text-4xl"
          >
            One panel for your whole PTT operation
          </h2>
          <p
            data-reveal
            style={{ "--reveal-delay": "160ms" }}
            className="mt-4 text-base leading-relaxed text-muted"
          >
            From a single app user on a demo to a fleet of hundreds on Premium,
            the same management tools scale with you.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, desc }, i) => (
            <div
              key={title}
              data-reveal
              style={{ "--reveal-delay": `${(i % 3) * 90 + Math.floor(i / 3) * 60}ms` }}
            >
              <TiltCard className="group h-full">
                <div className="relative h-full overflow-hidden rounded-2xl border border-border bg-white p-6 shadow-sm transition-all duration-300 group-hover:border-primary/40 group-hover:shadow-xl group-hover:shadow-primary/10">
                  <div className="tilt-glare" />
                  <div className="tilt-inner relative">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-white">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-dark">{title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {desc}
                    </p>
                  </div>
                </div>
              </TiltCard>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
