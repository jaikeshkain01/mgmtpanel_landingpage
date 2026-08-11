import { NextResponse } from "next/server";
import Stripe from "stripe";
import {
  PREMIUM_PRICE_PER_MONTH,
  PREMIUM_ANNUAL_MONTHS_CHARGED,
} from "@/lib/plans";

// Stripe SDK needs the Node.js runtime (not Edge).
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Amount is derived server-side per cycle — never trust a price from the client.
const CYCLE_RUPEES = {
  monthly: PREMIUM_PRICE_PER_MONTH,
  annually: PREMIUM_PRICE_PER_MONTH * PREMIUM_ANNUAL_MONTHS_CHARGED,
};

/**
 * Create a Stripe Checkout Session (TEST MODE) for the Premium plan and return
 * its hosted-checkout URL. The client redirects the browser to that URL.
 *
 * Requires STRIPE_SECRET_KEY (a `sk_test_…` key) in the server env. Test mode
 * needs no PAN/KYC/bank — pay with Stripe's test card 4242 4242 4242 4242.
 */
export async function POST(request) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    return NextResponse.json(
      {
        error:
          "Payments aren't configured yet. Add STRIPE_SECRET_KEY (a Stripe test key) to .env.local and restart the dev server.",
      },
      { status: 501 },
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const cycle = body?.cycle === "annually" ? "annually" : "monthly";
  const rupees = CYCLE_RUPEES[cycle];
  const email =
    typeof body?.email === "string" && body.email.includes("@")
      ? body.email
      : undefined;

  const origin =
    request.headers.get("origin") || new URL(request.url).origin;

  try {
    const stripe = new Stripe(key);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "inr",
            unit_amount: rupees * 100, // paise
            product_data: {
              name: `StackPTT Premium — ${
                cycle === "annually" ? "Yearly" : "Monthly"
              }`,
              description:
                cycle === "annually"
                  ? "Annual subscription (2 months free)"
                  : "Monthly subscription",
            },
          },
        },
      ],
      success_url: `${origin}/signup/premium?checkout=success`,
      cancel_url: `${origin}/signup/premium?checkout=cancel`,
      metadata: { plan: "premium", cycle },
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[checkout] Stripe error:", err.message);
    return NextResponse.json(
      { error: "Could not start checkout. Check your Stripe test key." },
      { status: 502 },
    );
  }
}
