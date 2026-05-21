import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Mail, Phone, AtSign, CalendarDays } from "lucide-react";

export default async function ClientProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: client } = await supabase
    .from("clients")
    .select("*")
    .eq("id", id)
    .eq("artist_id", user.id)
    .single();

  if (!client) notFound();

  const { data: appointments } = await supabase
    .from("appointments")
    .select("*")
    .eq("client_id", id)
    .order("start_time", { ascending: false });

  return (
    <div className="p-8 max-w-2xl">
      <Link href="/clients" className="flex items-center gap-1 text-sm text-zinc-400 hover:text-white mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Clients
      </Link>

      <div className="flex items-start gap-4 mb-8">
        <div className="w-14 h-14 rounded-full bg-zinc-800 flex items-center justify-center text-xl font-bold text-indigo-400">
          {client.full_name[0].toUpperCase()}
        </div>
        <div>
          <h1 className="text-2xl font-bold">{client.full_name}</h1>
          <p className="text-zinc-400 text-sm mt-0.5">
            Client since {format(new Date(client.created_at), "MMMM yyyy")}
          </p>
        </div>
      </div>

      <div className="grid gap-4 mb-8">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3">Contact</h2>
          <div className="space-y-2">
            {client.email && <div className="flex items-center gap-2 text-sm"><Mail className="w-4 h-4 text-zinc-500" />{client.email}</div>}
            {client.phone && <div className="flex items-center gap-2 text-sm"><Phone className="w-4 h-4 text-zinc-500" />{client.phone}</div>}
            {client.instagram && <div className="flex items-center gap-2 text-sm"><AtSign className="w-4 h-4 text-zinc-500" />@{client.instagram}</div>}
          </div>
        </div>

        {(client.allergies || client.skin_notes) && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3">Health notes</h2>
            {client.allergies && <p className="text-sm text-yellow-400/80 mb-1">⚠ Allergies: {client.allergies}</p>}
            {client.skin_notes && <p className="text-sm text-zinc-300">{client.skin_notes}</p>}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold">{client.session_count}</p>
            <p className="text-xs text-zinc-500 mt-1">Sessions</p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold">${client.total_spent}</p>
            <p className="text-xs text-zinc-500 mt-1">Total spent</p>
          </div>
        </div>
      </div>

      <h2 className="text-lg font-semibold mb-3">Appointment history</h2>
      {!appointments || appointments.length === 0 ? (
        <p className="text-zinc-500 text-sm">No appointments yet.</p>
      ) : (
        <div className="space-y-2">
          {appointments.map((appt) => (
            <Link
              key={appt.id}
              href={`/appointments/${appt.id}`}
              className="flex items-center gap-3 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-lg p-3 transition-colors"
            >
              <CalendarDays className="w-4 h-4 text-zinc-500 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{format(new Date(appt.start_time), "MMM d, yyyy")}</p>
                <p className="text-xs text-zinc-500 truncate">{appt.description}</p>
              </div>
              <Badge variant="outline" className="text-xs border-zinc-700 text-zinc-400">{appt.status}</Badge>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
