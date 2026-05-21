import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Mail, Phone, AtSign, MapPin, Ruler, DollarSign } from "lucide-react";
import Link from "next/link";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  confirmed: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  completed: "bg-green-500/10 text-green-400 border-green-500/20",
  cancelled: "bg-red-500/10 text-red-400 border-red-500/20",
  no_show: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
};

export default async function AppointmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: appt } = await supabase
    .from("appointments")
    .select("*, clients(*)")
    .eq("id", id)
    .eq("artist_id", user.id)
    .single();

  if (!appt) notFound();

  const client = (appt as any).clients;

  return (
    <div className="p-8 max-w-2xl">
      <Link href="/dashboard" className="flex items-center gap-1 text-sm text-zinc-400 hover:text-white mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back
      </Link>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{client?.full_name ?? "Unknown client"}</h1>
          <p className="text-zinc-400 text-sm mt-1">
            {format(new Date(appt.start_time), "EEEE, MMMM d yyyy")} at {format(new Date(appt.start_time), "h:mm a")}
          </p>
        </div>
        <Badge className={`border ${STATUS_COLORS[appt.status]}`}>{appt.status}</Badge>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {/* Client info */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-zinc-400 mb-3 uppercase tracking-wider">Client</h2>
          <div className="space-y-2">
            {client?.email && (
              <div className="flex items-center gap-2 text-sm"><Mail className="w-4 h-4 text-zinc-500" />{client.email}</div>
            )}
            {client?.phone && (
              <div className="flex items-center gap-2 text-sm"><Phone className="w-4 h-4 text-zinc-500" />{client.phone}</div>
            )}
            {client?.instagram && (
              <div className="flex items-center gap-2 text-sm"><AtSign className="w-4 h-4 text-zinc-500" />@{client.instagram}</div>
            )}
          </div>
        </div>

        {/* Tattoo details */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-zinc-400 mb-3 uppercase tracking-wider">Tattoo details</h2>
          <div className="space-y-3">
            {appt.description && <p className="text-sm leading-relaxed">{appt.description}</p>}
            <div className="flex gap-4">
              {appt.placement && (
                <div className="flex items-center gap-1.5 text-sm text-zinc-400">
                  <MapPin className="w-3.5 h-3.5" /> {appt.placement}
                </div>
              )}
              {appt.size && (
                <div className="flex items-center gap-1.5 text-sm text-zinc-400">
                  <Ruler className="w-3.5 h-3.5" /> {appt.size}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Payment */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-zinc-400 mb-3 uppercase tracking-wider">Payment</h2>
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-green-400" />
            <span className="text-lg font-semibold">${appt.deposit_amount ?? 0}</span>
            <span className="text-zinc-500 text-sm">deposit {appt.status === "confirmed" ? "received" : "pending"}</span>
          </div>
          {appt.total_price && (
            <p className="text-sm text-zinc-400 mt-1">Total price: ${appt.total_price}</p>
          )}
        </div>

        {/* Notes */}
        {appt.notes && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-zinc-400 mb-3 uppercase tracking-wider">Notes</h2>
            <p className="text-sm leading-relaxed">{appt.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
}
