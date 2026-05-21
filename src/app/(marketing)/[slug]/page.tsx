import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AtSign, CalendarCheck } from "lucide-react";

export default async function ArtistPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("slug", slug)
    .eq("onboarding_complete", true)
    .single();

  if (!profile) notFound();

  const { data: portfolio } = await supabase
    .from("portfolio_items")
    .select("*")
    .eq("artist_id", profile.id)
    .eq("is_featured", true)
    .limit(6);

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Hero */}
      <div className="max-w-2xl mx-auto px-4 pt-16 pb-8">
        <div className="flex items-start gap-6">
          <div className="w-20 h-20 rounded-full bg-zinc-800 flex items-center justify-center text-2xl font-bold text-indigo-400 shrink-0">
            {profile.display_name?.[0] ?? "?"}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold">{profile.display_name}</h1>
            {profile.instagram && (
              <a
                href={`https://instagram.com/${profile.instagram}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm text-zinc-400 hover:text-indigo-400 mt-1 transition-colors"
              >
                <AtSign className="w-3 h-3" /> @{profile.instagram}
              </a>
            )}
            {profile.bio && (
              <p className="text-zinc-300 text-sm mt-3 leading-relaxed">{profile.bio}</p>
            )}
            {profile.styles && profile.styles.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {profile.styles.map((s: string) => (
                  <Badge key={s} variant="outline" className="border-zinc-700 text-zinc-400 text-xs">
                    {s}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-8 bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm text-zinc-400">
            <CalendarCheck className="w-4 h-4 text-indigo-400" />
            <span>Deposit required to secure your appointment</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold text-white">${profile.deposit_amount}</span>
            <span className="text-zinc-400 text-sm">deposit</span>
          </div>
          <Link href={`/${slug}/book`}>
            <Button className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold h-12 text-base">
              Book an appointment →
            </Button>
          </Link>
          <p className="text-xs text-zinc-500 text-center">
            Secure payment via Stripe. Deposit applied to your final price.
          </p>
        </div>

        {/* Portfolio */}
        {portfolio && portfolio.length > 0 && (
          <div className="mt-10">
            <h2 className="text-lg font-semibold mb-4">Recent work</h2>
            <div className="grid grid-cols-3 gap-2">
              {portfolio.map((item) => (
                <div key={item.id} className="aspect-square rounded-lg overflow-hidden bg-zinc-800">
                  <img src={item.image_url} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="text-center text-xs text-zinc-600 mt-12">
          Powered by <span className="text-indigo-500">InkFlow</span>
        </p>
      </div>
    </div>
  );
}
