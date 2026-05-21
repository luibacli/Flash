import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { stripe } from "@/lib/stripe/client";
import { Button } from "@/components/ui/button";
import { CheckCircle2, AlertCircle, ExternalLink } from "lucide-react";
import Link from "next/link";

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<{ connected?: string }> }) {
  const { connected } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("stripe_acct_id")
    .eq("id", user.id)
    .single();

  let isVerified = false;
  if (profile?.stripe_acct_id) {
    try {
      const acct = await stripe.accounts.retrieve(profile.stripe_acct_id);
      isVerified = acct.charges_enabled;
    } catch {}
  }

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-2xl font-bold mb-2">Payments</h1>
      <p className="text-zinc-400 text-sm mb-8">Connect your Stripe account to receive deposits directly from clients.</p>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
        <div className="flex items-start gap-3">
          {isVerified ? (
            <CheckCircle2 className="w-5 h-5 text-green-400 mt-0.5 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-yellow-400 mt-0.5 shrink-0" />
          )}
          <div>
            <p className="font-medium">
              {isVerified ? "Stripe connected" : "Stripe not connected"}
            </p>
            <p className="text-sm text-zinc-400 mt-0.5">
              {isVerified
                ? "You can now receive deposits. Funds go directly to your bank account."
                : "Connect your Stripe account to start accepting deposits. Takes about 2 minutes."}
            </p>
          </div>
        </div>

        {connected && isVerified && (
          <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3 text-sm text-green-400">
            Stripe connected successfully. You can now accept deposits.
          </div>
        )}

        {!isVerified && (
          <Link href="/api/stripe/connect">
            <Button className="bg-indigo-600 hover:bg-indigo-500 w-full">
              Connect Stripe account →
            </Button>
          </Link>
        )}

        {isVerified && (
          <div className="text-sm text-zinc-500 space-y-1">
            <p>Stripe account ID: <span className="text-zinc-300 font-mono text-xs">{profile?.stripe_acct_id}</span></p>
            <a
              href="https://dashboard.stripe.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              Open Stripe dashboard <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        )}
      </div>

      <div className="mt-4 bg-zinc-900 border border-zinc-800 rounded-xl p-5">
        <h2 className="font-medium mb-2">How deposits work</h2>
        <ul className="text-sm text-zinc-400 space-y-2">
          <li>• Client books and pays deposit via Stripe Checkout</li>
          <li>• Deposit lands directly in your Stripe account</li>
          <li>• InkFlow charges <span className="text-white font-medium">$0 platform fee</span> on deposits</li>
          <li>• Only Stripe's standard processing fee applies (~2.9% + $0.30)</li>
          <li>• Payouts go to your bank on Stripe's standard schedule</li>
        </ul>
      </div>
    </div>
  );
}
