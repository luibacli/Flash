import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { signOut } from "@/lib/supabase/actions";
import {
  LayoutDashboard, Calendar, Users, Image, Settings, LogOut, ExternalLink
} from "lucide-react";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/clients", label: "Clients", icon: Users },
  { href: "/portfolio", label: "Portfolio", icon: Image },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, slug, plan, onboarding_complete")
    .eq("id", user.id)
    .single();

  if (profile && !profile.onboarding_complete) redirect("/onboarding");

  return (
    <div className="flex h-screen bg-[#0a0a0a]">
      {/* Sidebar */}
      <aside className="w-56 border-r border-zinc-800 flex flex-col py-6 px-3 shrink-0">
        <Link href="/dashboard" className="px-3 mb-8">
          <span className="text-xl font-bold">Ink<span className="text-indigo-500">Flow</span></span>
        </Link>

        <nav className="flex-1 space-y-1">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors"
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-zinc-800 pt-4 mt-4 space-y-2">
          {profile?.slug && (
            <a
              href={`/${profile.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-zinc-500 hover:text-white hover:bg-zinc-900 transition-colors"
            >
              <ExternalLink className="w-3 h-3" /> View booking page
            </a>
          )}
          <div className="px-3 py-2">
            <p className="text-xs text-zinc-500 truncate">{profile?.display_name}</p>
            <span className="text-xs text-indigo-400 capitalize">{profile?.plan?.replace("_", " ")}</span>
          </div>
          <form action={signOut}>
            <button
              type="submit"
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-zinc-500 hover:text-red-400 hover:bg-zinc-900 transition-colors w-full"
            >
              <LogOut className="w-3 h-3" /> Sign out
            </button>
          </form>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
