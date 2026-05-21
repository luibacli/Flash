import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday } from "date-fns";
import Link from "next/link";

export default async function CalendarPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const { data: appointments } = await supabase
    .from("appointments")
    .select("id, start_time, status, clients(full_name)")
    .eq("artist_id", user.id)
    .gte("start_time", monthStart.toISOString())
    .lte("start_time", monthEnd.toISOString())
    .in("status", ["pending", "confirmed"]);

  function apptsByDay(day: Date) {
    return appointments?.filter((a) => isSameDay(new Date(a.start_time), day)) ?? [];
  }

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const startPad = monthStart.getDay();

  return (
    <div className="p-8 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">{format(now, "MMMM yyyy")}</h1>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-zinc-800">
          {dayNames.map((d) => (
            <div key={d} className="py-3 text-center text-xs font-medium text-zinc-500 uppercase tracking-wider">
              {d}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7">
          {/* Empty cells for start padding */}
          {Array.from({ length: startPad }).map((_, i) => (
            <div key={`pad-${i}`} className="min-h-[80px] border-b border-r border-zinc-800/50" />
          ))}

          {days.map((day, i) => {
            const dayAppts = apptsByDay(day);
            const isCurrentDay = isToday(day);
            const colPos = (startPad + i) % 7;
            return (
              <div
                key={day.toISOString()}
                className={`min-h-[80px] p-2 border-b border-zinc-800/50 ${colPos < 6 ? "border-r" : ""} ${isCurrentDay ? "bg-indigo-950/20" : ""}`}
              >
                <span className={`text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full mb-1 ${isCurrentDay ? "bg-indigo-600 text-white" : "text-zinc-400"}`}>
                  {format(day, "d")}
                </span>
                <div className="space-y-0.5">
                  {dayAppts.slice(0, 2).map((appt) => (
                    <Link
                      key={appt.id}
                      href={`/appointments/${appt.id}`}
                      className="block text-xs bg-indigo-600/20 text-indigo-300 rounded px-1 py-0.5 truncate hover:bg-indigo-600/40 transition-colors"
                    >
                      {format(new Date(appt.start_time), "h:mm a")} · {(appt as any).clients?.full_name ?? "Client"}
                    </Link>
                  ))}
                  {dayAppts.length > 2 && (
                    <p className="text-xs text-zinc-500">+{dayAppts.length - 2} more</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
