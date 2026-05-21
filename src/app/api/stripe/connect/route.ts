import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { stripe } from "@/lib/stripe/client";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles")
    .select("stripe_acct_id")
    .eq("id", user.id)
    .single();

  let accountId = profile?.stripe_acct_id;

  // Create Connect account if doesn't exist
  if (!accountId) {
    const account = await stripe.accounts.create({ type: "express" });
    accountId = account.id;
    await supabase.from("profiles").update({ stripe_acct_id: accountId }).eq("id", user.id);
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const accountLink = await stripe.accountLinks.create({
    account: accountId,
    refresh_url: `${appUrl}/settings/payments?refresh=true`,
    return_url: `${appUrl}/settings/payments?connected=true`,
    type: "account_onboarding",
  });

  return NextResponse.redirect(accountLink.url);
}
