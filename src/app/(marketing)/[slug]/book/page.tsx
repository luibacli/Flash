"use client";

import { useState, use } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { ArrowLeft, Lock } from "lucide-react";
import Link from "next/link";

interface BookPageProps {
  params: Promise<{ slug: string }>;
}

export default function BookPage({ params }: BookPageProps) {
  const { slug } = use(params);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    instagram: "",
    description: "",
    placement: "",
    size: "",
    preferred_date: "",
  });

  function set(field: string) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, slug }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong");
      // Redirect to Stripe Checkout
      window.location.href = data.checkoutUrl;
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <div className="max-w-lg mx-auto px-4 pt-8 pb-16">
        <Link href={`/${slug}`} className="flex items-center gap-1 text-sm text-zinc-400 hover:text-white mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>

        <h1 className="text-2xl font-bold mb-1">Book your appointment</h1>
        <p className="text-zinc-400 text-sm mb-8">Fill in the details below and pay your deposit to secure your spot.</p>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Client info */}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">Your info</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Full name *</Label>
                <Input value={form.full_name} onChange={set("full_name")} placeholder="Alex Rivera" required />
              </div>
              <div className="space-y-1.5">
                <Label>Email *</Label>
                <Input type="email" value={form.email} onChange={set("email")} placeholder="alex@email.com" required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Phone</Label>
                <Input type="tel" value={form.phone} onChange={set("phone")} placeholder="+1 555 000 0000" />
              </div>
              <div className="space-y-1.5">
                <Label>Instagram</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 text-sm">@</span>
                  <Input className="pl-6" value={form.instagram} onChange={set("instagram")} placeholder="yourhandle" />
                </div>
              </div>
            </div>
          </div>

          {/* Tattoo details */}
          <div className="space-y-4 pt-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">Tattoo details</h2>
            <div className="space-y-1.5">
              <Label>Description *</Label>
              <Textarea
                value={form.description}
                onChange={set("description")}
                placeholder="Describe what you want — style, subject, mood, references…"
                rows={3}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Placement</Label>
                <Input value={form.placement} onChange={set("placement")} placeholder="e.g. Left forearm" />
              </div>
              <div className="space-y-1.5">
                <Label>Size</Label>
                <Input value={form.size} onChange={set("size")} placeholder="e.g. Palm-sized" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Preferred date</Label>
              <Input type="date" value={form.preferred_date} onChange={set("preferred_date")} min={new Date().toISOString().split("T")[0]} />
            </div>
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-500 h-12 text-base font-semibold"
              disabled={loading}
            >
              {loading ? "Redirecting to payment…" : "Pay deposit & confirm →"}
            </Button>
            <div className="flex items-center justify-center gap-1.5 mt-3 text-xs text-zinc-500">
              <Lock className="w-3 h-3" />
              Secure payment by Stripe. Your card info never touches our servers.
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
