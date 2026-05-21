import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { stripe } from "@/lib/stripe/client";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";

const PLANS = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "forever",
    features: ["Up to 10 bookings/month", "Booking page", "Stripe deposits", "Email confirmations"],
  },
  {
    id: "solo_pro",
    name: "Solo Pro",
    price: "$29",
    period: "/month",
    features: ["Unlimited bookings", "Everything in Free", "Automated reminders", "Client records", "Priority support"],
    priceId: process.env.STRIPE_SOLO_PRO_PRICE_ID,
    highlight: true,
  },
  {
    id: "studio",
    name: "Studio",
    price: "$79",
    period: "/month",
    features: ["Everything in Solo Pro", "Up to 5 artists", "Studio dashboard", "Multi-artist calendar"],
    priceId: process.env.STRIPE_STUDIO_PRICE_ID,
  },
];

export default async function BillingPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("plan, stripe_cust_id")
    .eq("id", user.id)
    .single();

  const currentPlan = profile?.plan ?? "free";

  async function createCheckout(priceId: string) {
    "use server";
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [{ price: priceId, quantity: 1 }],
      customer: profile?.stripe_cust_id ?? undefined,
      metadata: { user_id: user!.id },
      success_url: `${appUrl}/settings/billing?upgraded=true`,
      cancel_url: `${appUrl}/settings/billing`,
    });
    redirect(session.url!);
  }

  return (
    <div className="p-8 max-w-3xl">
      <h1 className="text-2xl font-bold mb-2">Billing</h1>
      <p className="text-zinc-400 text-sm mb-8">
        Current plan: <span className="text-indigo-400 font-medium capitalize">{currentPlan.replace("_", " ")}</span>
      </p>

      <div className="grid grid-cols-3 gap-4">
        {PLANS.map((plan) => {
          const isCurrentPlan = currentPlan === plan.id;
          return (
            <div
              key={plan.id}
              className={`bg-zinc-900 border rounded-xl p-5 flex flex-col ${plan.highlight ? "border-indigo-600" : "border-zinc-800"}`}
            >
              {plan.highlight && (
                <span className="text-xs text-indigo-400 font-medium uppercase tracking-wider mb-2">Most popular</span>
              )}
              <h2 className="font-bold text-lg">{plan.name}</h2>
              <div className="mt-1 mb-4">
                <span className="text-3xl font-bold">{plan.price}</span>
                <span className="text-zinc-500 text-sm">{plan.period}</span>
              </div>
              <ul className="space-y-2 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-zinc-300">
                    <CheckCircle2 className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <div className="mt-5">
                {isCurrentPlan ? (
                  <Button variant="outline" className="w-full border-zinc-700" disabled>Current plan</Button>
                ) : plan.priceId ? (
                  <form action={createCheckout.bind(null, plan.priceId)}>
                    <Button type="submit" className={`w-full ${plan.highlight ? "bg-indigo-600 hover:bg-indigo-500" : ""}`}>
                      Upgrade →
                    </Button>
                  </form>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-zinc-500 mt-6 text-center">
        No platform fees on deposits — ever. Cancel anytime.
      </p>
    </div>
  );
}
