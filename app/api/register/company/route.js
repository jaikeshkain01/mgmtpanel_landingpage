import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { findCompanyByUsername, createCompany } from "@/lib/server/companyQueries";
import { sendMail } from "@/lib/server/mailer";
import { accountWelcomeEmail } from "@/lib/server/emailTemplates";

// mysql2/bcryptjs/nodemailer need the Node.js runtime (not Edge).
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Where the welcome email points users to log in (server-only env, falls back
// to the known panel URL).
const PANEL_URL = process.env.PANEL_URL || "http://172.236.185.234:4000";

// Plan drives subscription state + app-user cap (mirrors the panel backend):
//   demo    -> issubscrived = 0, Total_Apps = 10
//   premium -> issubscrived = 1, Total_Apps = unlimited (large sentinel)
const DEMO_APP_LIMIT = 10;
const PREMIUM_APP_LIMIT = 999999;

// Premium onboarding email stays gated until the premium flow is complete.
const PREMIUM_EMAIL_ENABLED = false;

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const {
    username,
    password,
    display_name,
    type,
    contact_number,
    email,
    plan = "demo",
    app_user_valid_days,
    subscription_months,
    // Feature toggles (flat), same shape the panel form uses.
    grp_call,
    priv_call,
    enc,
    live_gps,
    geo_fence,
    chat,
  } = body || {};

  // --- minimal server-side validation ---
  if (!username || String(username).trim().length < 3) {
    return NextResponse.json({ error: "Username is required (min 3 chars)" }, { status: 400 });
  }
  if (!password || String(password).length < 6) {
    return NextResponse.json({ error: "Password is required (min 6 chars)" }, { status: 400 });
  }
  if (!display_name || !String(display_name).trim()) {
    return NextResponse.json({ error: "Company name is required" }, { status: 400 });
  }

  try {
    const existing = await findCompanyByUsername(username);
    if (existing.length > 0) {
      return NextResponse.json({ error: "Company already exists" }, { status: 400 });
    }

    const isPremium = plan === "premium";
    const issubscrived = isPremium ? 1 : 0;
    const total_apps = isPremium ? PREMIUM_APP_LIMIT : DEMO_APP_LIMIT;

    const hashedPassword = await bcrypt.hash(password, await bcrypt.genSalt(10));

    await createCompany({
      username: String(username).trim(),
      password: hashedPassword,
      displayName: String(display_name).trim(),
      contact_number,
      email,
      issubscrived,
      total_apps,
      userRole: type || "Administrator",
      grp_call,
      priv_call,
      enc,
      live_gps,
      geo_fence,
      chat,
    });

    // Fire-and-forget welcome email (demo now; premium gated).
    const shouldSendWelcome =
      email && (plan === "demo" || (plan === "premium" && PREMIUM_EMAIL_ENABLED));

    if (shouldSendWelcome) {
      const { subject, text, html } = accountWelcomeEmail({
        companyName: display_name,
        username: String(username).trim(),
        panelUrl: PANEL_URL,
        plan,
        appUserValidDays: app_user_valid_days,
        subscriptionMonths: subscription_months,
      });
      sendMail({ to: email, subject, text, html }).catch((err) =>
        console.error("[register] Welcome email error:", err.message)
      );
    }

    return NextResponse.json(
      { message: "Company registered successfully" },
      { status: 201 }
    );
  } catch (err) {
    console.error("Company registration error:", err);
    // Surface a clearer hint when the DB is unreachable or columns are missing.
    if (err.code === "ER_BAD_FIELD_ERROR") {
      return NextResponse.json(
        { error: "Database is missing the email/issubscrived column. Run the ALTER TABLE statements." },
        { status: 500 }
      );
    }
    if (err.code === "ER_ACCESS_DENIED_ERROR" || err.code === "ER_DBACCESS_DENIED_ERROR") {
      return NextResponse.json(
        { error: "Database authentication failed. Check DB_USER / DB_PASS and that the user is granted on this host." },
        { status: 503 }
      );
    }
    const dbUnreachable = [
      "ECONNREFUSED",
      "ETIMEDOUT",
      "ENOTFOUND",
      "EHOSTUNREACH",
      "PROTOCOL_CONNECTION_LOST",
    ];
    if (dbUnreachable.includes(err.code)) {
      return NextResponse.json(
        { error: "Could not reach the database. Check DB_* settings / host reachability." },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
