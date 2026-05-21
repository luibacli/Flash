import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { format, isToday, isTomorrow, startOfDay, endOfDay, startOfMonth, endOfMonth } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { CalendarCheck, DollarSign, Users, Clock } from "lucide-react";
import Link from "next/link";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  confirmed: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  completed: "bg-green-500/10 text-green-400 border-green-500/20",
  cancelled: "bg-red-500/10 text-red-400 border-red-500/20",
  no_show: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const now = new Date();

  const [{ data: upcoming }, { data: stats }] = await Promise.all([
    supabase
      .from("appointments")
      .select("*, clients(full_name, email)")
      .eq("artist_id", user.id)
      .in("status", ["pending", "confirmed"])
      .gte("start_time", startOfDay(now).toISOString())
      .order("start_time", { ascending: true })
      .limit(10),
    supabase
      .from("appointments")
      .select("deposit_amount, status, created_at")
      .eq("artist_id", user.id)
      .gte("created_at", startOfMonth(now).toISOString())
      .lte("created_at", endOfMonth(now).toISOString()),
  ]);

  const monthlyRevenue = stats?.filter((a) => a.status === "confirmed" || a.status === "completed")
    .reduce((sum, a) => sum + (a.deposit_amount ?? 0), 0) ?? 0;
  const totalBookings = stats?.length ?? 0;
  const todayCount = upcoming?.filter((a) => isToday(new Date(a.start_time))).length ?? 0;

  function dayLabel(dateStr: string) {
    const d = new Date(dateStr);
    if (isToday(d)) return "Today";
    if (isTomorrow(d)) return "Tomorrow";
    return format(d, "EEE, MMM d");
  }

  return (
    <div className="p-8 max-w-4xl">
      <h1 className="text-2xl font-bold mb-1">Dashboard</h1>
      <p className="text-zinc-400 text-sm mb-8">{format(now, "EEEE, MMMM d yyyy")}</p>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-10">
        {[
          { label: "Today's appointments", value: todayCount, icon: CalendarCheck, color: "text-indigo-400" },
          { label: "This month's deposits", value: `$${monthlyRevenue.toFixed(0)}`, icon: DollarSign, color: "text-green-400" },
          { label: "Bookings this month", value: totalBookings, icon: Users, color: "text-violet-400" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Icon className={`w-4 h-4 ${color}`} />
              <span className="text-xs text-zinc-500">{label}</span>
            </div>
            <p className="text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      {/* Upcoming */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Upcoming appointments</h2>
        {!upcoming || upcoming.length === 0 ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-10 text-center text-zinc-500">
            <CalendarCheck className="w-8 h-8 mx-auto mb-3 text-zinc-700" />
            <p>No upcoming appointments.</p>
            <p className="text-sm mt-1">Share your <Link href="/settings" className="text-indigo-400 hover:underline">booking link</Link> to get started.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {upcoming.map((appt) => (
              <Link
                key={appt.id}
                href={`/appointments/${appt.id}`}
                className="flex items-center gap-4 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-xl p-4 transition-colors"
              >
                <div className="text-center min-w-[48px]">
                  <p className="text-xs text-zinc-500">{dayLabel(appt.start_time)}</p>
                  <p className="font-semibold text-sm">{format(new Date(appt.start_time), "h:mm a")}</p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{(appt as any).clients?.full_name ?? "Unknown client"}</p>
                  <p className="text-xs text-zinc-500 truncate">{appt.description}</p>
                </div>
                <div className="flex items-center gap-3">
                  {appt.deposit_amount && (
                    <span className="text-sm text-green-400 font-medium">${appt.deposit_amount}</span>
                  )}
                  <Badge className={`text-xs border ${STATUS_COLORS[appt.status]}`}>
                    {appt.status}
                  </Badge>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
