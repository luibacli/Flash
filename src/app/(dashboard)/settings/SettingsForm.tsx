"use client";

import { useState } from "react";
import { updateProfile } from "@/lib/supabase/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Copy, Check } from "lucide-react";
import type { Profile } from "@/lib/supabase/types";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://getflash.app";

export default function SettingsForm({ profile }: { profile: Profile | null }) {
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({
    display_name: profile?.display_name ?? "",
    slug: profile?.slug ?? "",
    bio: profile?.bio ?? "",
    instagram: profile?.instagram ?? "",
    deposit_amount: profile?.deposit_amount ?? 50,
  });

  function set(field: string) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const result = await updateProfile(form);
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Settings saved");
    }
    setLoading(false);
  }

  function copyLink() {
    navigator.clipboard.writeText(`${APP_URL}/${form.slug}`);
    setCopied(true);
    toast.success("Booking link copied!");
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Booking link */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3">Your booking link</h2>
        <div className="flex items-center gap-2 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2">
          <span className="text-sm text-zinc-400 truncate flex-1">{APP_URL}/{form.slug}</span>
          <button type="button" onClick={copyLink} className="text-zinc-400 hover:text-white transition-colors">
            {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Profile */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Profile</h2>
        <div className="space-y-1.5">
          <Label>Artist name</Label>
          <Input value={form.display_name} onChange={set("display_name")} placeholder="Your artist name" />
        </div>
        <div className="space-y-1.5">
          <Label>Booking URL slug</Label>
          <div className="flex items-center gap-2 bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm">
            <span className="text-zinc-500">getflash.app/</span>
            <input
              className="flex-1 bg-transparent outline-none text-white"
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") }))}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Bio</Label>
          <Textarea value={form.bio} onChange={set("bio")} rows={3} placeholder="Tell clients about yourself and your style…" />
        </div>
        <div className="space-y-1.5">
          <Label>Instagram handle</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500">@</span>
            <Input className="pl-7" value={form.instagram} onChange={set("instagram")} placeholder="yourtattoohandle" />
          </div>
        </div>
      </div>

      {/* Booking rules */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Booking rules</h2>
        <div className="space-y-1.5">
          <Label>Default deposit amount (USD)</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500">$</span>
            <Input
              type="number" min={10} max={500} className="pl-7"
              value={form.deposit_amount}
              onChange={(e) => setForm((f) => ({ ...f, deposit_amount: Number(e.target.value) }))}
            />
          </div>
          <p className="text-xs text-zinc-500">Clients pay this when booking. Deposited directly to your Stripe account.</p>
        </div>
      </div>

      <Button type="submit" className="bg-indigo-600 hover:bg-indigo-500" disabled={loading}>
        {loading ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
