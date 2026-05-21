import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { Users, Mail, AtSign} from "lucide-react";

export default async function ClientsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: clients } = await supabase
    .from("clients")
    .select("*")
    .eq("artist_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="p-8 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Clients</h1>
          <p className="text-zinc-400 text-sm mt-1">{clients?.length ?? 0} total clients</p>
        </div>
      </div>

      {!clients || clients.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-12 text-center text-zinc-500">
          <Users className="w-8 h-8 mx-auto mb-3 text-zinc-700" />
          <p>No clients yet.</p>
          <p className="text-sm mt-1">Clients are created automatically when someone books through your page.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {clients.map((client) => (
            <Link
              key={client.id}
              href={`/clients/${client.id}`}
              className="flex items-center gap-4 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-xl p-4 transition-colors"
            >
              <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-sm font-bold text-indigo-400 shrink-0">
                {client.full_name[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium">{client.full_name}</p>
                <div className="flex items-center gap-3 mt-0.5">
                  {client.email && (
                    <span className="flex items-center gap-1 text-xs text-zinc-500">
                      <Mail className="w-3 h-3" /> {client.email}
                    </span>
                  )}
                  {client.instagram && (
                    <span className="flex items-center gap-1 text-xs text-zinc-500">
                      <AtSign className="w-3 h-3" /> @{client.instagram}
                    </span>
                  )}
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-sm font-medium">{client.session_count} sessions</p>
                <p className="text-xs text-zinc-500">${client.total_spent} total</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
