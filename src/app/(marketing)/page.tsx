import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Zap, Shield, Bell } from "lucide-react";

const FEATURES = [
  { icon: Zap, title: "Live in 5 minutes", desc: "Sign up, set your deposit, share your link. Done." },
  { icon: Shield, title: "$0 platform fee on deposits", desc: "Unlike other tools, we never touch your deposit money. You keep every cent." },
  { icon: Bell, title: "Auto reminders", desc: "Clients get email reminders 48h and 24h before. No more no-shows." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <nav className="flex items-center justify-between px-8 py-5 border-b border-zinc-900">
        <span className="text-xl font-bold">Ink<span className="text-indigo-500">Flow</span></span>
        <div className="flex items-center gap-3">
          <Link href="/login">
            <Button variant="ghost" className="text-zinc-400 hover:text-white">Sign in</Button>
          </Link>
          <Link href="/signup">
            <Button className="bg-indigo-600 hover:bg-indigo-500">Start free</Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="max-w-3xl mx-auto px-6 pt-24 pb-16 text-center">
        <h1 className="text-5xl font-bold leading-tight tracking-tight">
          Stop chasing deposits.<br />
          <span className="text-indigo-500">Focus on the art.</span>
        </h1>
        <p className="mt-6 text-xl text-zinc-400 max-w-xl mx-auto">
          InkFlow gives tattoo artists a booking page, automatic deposit collection, and client reminders — in one tool.
        </p>
        <div className="mt-8 flex items-center justify-center gap-4">
          <Link href="/signup">
            <Button className="bg-indigo-600 hover:bg-indigo-500 h-12 px-8 text-base font-semibold">
              Get started free →
            </Button>
          </Link>
        </div>
        <p className="mt-3 text-sm text-zinc-600">No credit card required. Free tier available.</p>
      </div>

      {/* Features */}
      <div className="max-w-4xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
              <Icon className="w-6 h-6 text-indigo-400 mb-4" />
              <h3 className="font-semibold mb-2">{title}</h3>
              <p className="text-sm text-zinc-400">{desc}</p>
            </div>
          ))}
        </div>

        {/* Pricing callout */}
        <div className="mt-10 bg-indigo-950/30 border border-indigo-800/40 rounded-xl p-8 text-center">
          <h2 className="text-2xl font-bold mb-2">Simple, honest pricing</h2>
          <p className="text-zinc-400 mb-6">Free to start. $29/month when you're ready to grow.</p>
          <div className="grid grid-cols-2 gap-4 max-w-md mx-auto text-left">
            {["Unlimited bookings", "Stripe deposit collection", "Automated email reminders", "Client records"].map((f) => (
              <div key={f} className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
                <span className="text-zinc-300">{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
