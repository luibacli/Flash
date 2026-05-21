"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateProfile } from "@/lib/supabase/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Check, Copy, AtSign, Link2 } from "lucide-react";

const STYLES = ["Traditional", "Neo-Traditional", "Realism", "Watercolor", "Blackwork", "Japanese", "Geometric", "Fine Line", "Tribal", "New School"];
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://inkflow.app";

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const [form, setForm] = useState({
    display_name: "",
    slug: "",
    bio: "",
    instagram: "",
    styles: [] as string[],
    deposit_amount: 50,
  });

  function toggleStyle(s: string) {
    setForm((f) => ({
      ...f,
      styles: f.styles.includes(s) ? f.styles.filter((x) => x !== s) : [...f.styles, s],
    }));
  }

  function slugify(val: string) {
    return val.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
  }

  async function handleNext() {
    if (step === 1) {
      if (!form.display_name || !form.slug) {
        toast.error("Artist name and booking URL are required");
        return;
      }
      setStep(2);
    } else if (step === 2) {
      setLoading(true);
      const result = await updateProfile({
        ...form,
        onboarding_complete: true,
      });
      if (result?.error) {
        toast.error(result.error);
        setLoading(false);
        return;
      }
      setStep(3);
      setLoading(false);
    } else {
      router.push("/dashboard");
    }
  }

  const bookingUrl = `${APP_URL}/${form.slug}`;

  function copyLink() {
    navigator.clipboard.writeText(bookingUrl);
    setCopied(true);
    toast.success("Link copied!");
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">
            Ink<span className="text-indigo-500">Flow</span>
          </h1>
          <p className="mt-1 text-zinc-400 text-sm">Step {step} of 3</p>
          {/* Progress bar */}
          <div className="mt-3 h-1 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 transition-all duration-500 rounded-full"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        </div>

        {/* Step 1: Artist identity */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-semibold">Tell us about your art</h2>
              <p className="text-sm text-zinc-400 mt-1">Clients will see this on your booking page.</p>
            </div>
            <div className="space-y-2">
              <Label>Artist name</Label>
              <Input
                placeholder="e.g. Alex Rivera Tattoo"
                value={form.display_name}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((f) => ({ ...f, display_name: val, slug: slugify(val) }));
                }}
              />
            </div>
            <div className="space-y-2">
              <Label>Your booking URL</Label>
              <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-700 rounded-md px-3 py-2 text-sm">
                <span className="text-zinc-500">inkflow.app/</span>
                <input
                  className="flex-1 bg-transparent outline-none text-white"
                  value={form.slug}
                  onChange={(e) => setForm((f) => ({ ...f, slug: slugify(e.target.value) }))}
                  placeholder="your-name"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Bio (optional)</Label>
              <Textarea
                placeholder="NYC-based tattoo artist specialising in fine line and blackwork…"
                value={form.bio}
                onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label>Instagram handle (optional)</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500">@</span>
                <Input
                  className="pl-7"
                  placeholder="yourtattoohandle"
                  value={form.instagram}
                  onChange={(e) => setForm((f) => ({ ...f, instagram: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Your styles</Label>
              <div className="flex flex-wrap gap-2">
                {STYLES.map((s) => (
                  <Badge
                    key={s}
                    variant={form.styles.includes(s) ? "default" : "outline"}
                    className={`cursor-pointer transition-colors ${form.styles.includes(s) ? "bg-indigo-600 hover:bg-indigo-500 border-indigo-600" : "border-zinc-700 hover:border-indigo-500 text-zinc-300"}`}
                    onClick={() => toggleStyle(s)}
                  >
                    {s}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Deposit settings */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-semibold">Set your deposit</h2>
              <p className="text-sm text-zinc-400 mt-1">Clients pay this when they book. Goes straight to your Stripe account.</p>
            </div>
            <div className="space-y-2">
              <Label>Deposit amount (USD)</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500">$</span>
                <Input
                  type="number"
                  min={10}
                  max={500}
                  className="pl-7"
                  value={form.deposit_amount}
                  onChange={(e) => setForm((f) => ({ ...f, deposit_amount: Number(e.target.value) }))}
                />
              </div>
              <p className="text-xs text-zinc-500">Typical range: $50–$150. You keep 100% minus Stripe fees (~2.9% + $0.30).</p>
            </div>
            <div className="rounded-lg bg-indigo-950/40 border border-indigo-800/50 p-4 text-sm text-indigo-300 space-y-1">
              <p className="font-medium text-indigo-200">No platform fees on deposits.</p>
              <p className="text-indigo-400">Unlike other booking tools that take 10% of every deposit, InkFlow charges $0. Your deposit is yours.</p>
            </div>
            <div className="rounded-lg bg-zinc-900 border border-zinc-800 p-4 text-sm space-y-1">
              <p className="font-medium">Connect Stripe to receive deposits</p>
              <p className="text-zinc-400">After completing setup, go to Settings → Payments to connect your Stripe account. Takes 2 minutes.</p>
            </div>
          </div>
        )}

        {/* Step 3: Share link */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center mx-auto">
                <Check className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-semibold">You're live.</h2>
              <p className="text-sm text-zinc-400">Your booking page is ready. Share it with clients right now.</p>
            </div>
            <div className="bg-zinc-900 border border-zinc-700 rounded-lg p-4 flex items-center justify-between gap-3">
              <span className="text-sm text-indigo-400 truncate">{bookingUrl}</span>
              <Button size="sm" variant="ghost" onClick={copyLink} className="shrink-0">
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <a
                href={`https://instagram.com`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-sm transition-colors"
              >
                <AtSign className="w-4 h-4" /> Instagram
              </a>
              <a
                href={`https://wa.me/?text=Book%20your%20tattoo%20appointment%20with%20me%3A%20${encodeURIComponent(bookingUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-sm transition-colors"
              >
                <Link2 className="w-4 h-4" /> WhatsApp
              </a>
            </div>
          </div>
        )}

        <Button
          className="w-full bg-indigo-600 hover:bg-indigo-500"
          onClick={handleNext}
          disabled={loading}
        >
          {loading ? "Saving…" : step === 3 ? "Go to dashboard →" : "Continue →"}
        </Button>
      </div>
    </div>
  );
}
