import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Image as ImageIcon } from "lucide-react";

export default async function PortfolioPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: items } = await supabase
    .from("portfolio_items")
    .select("*")
    .eq("artist_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="p-8 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Portfolio</h1>
          <p className="text-zinc-400 text-sm mt-1">Featured images show on your public booking page.</p>
        </div>
      </div>

      {!items || items.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-12 text-center text-zinc-500">
          <ImageIcon className="w-8 h-8 mx-auto mb-3 text-zinc-700" />
          <p>No portfolio images yet.</p>
          <p className="text-sm mt-1">Portfolio upload coming in Phase 2.</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          {items.map((item) => (
            <div key={item.id} className="aspect-square rounded-xl overflow-hidden bg-zinc-800 relative group">
              <img src={item.image_url} alt="" className="w-full h-full object-cover" />
              {item.is_featured && (
                <span className="absolute top-2 left-2 bg-indigo-600 text-white text-xs px-2 py-0.5 rounded-full">Featured</span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
