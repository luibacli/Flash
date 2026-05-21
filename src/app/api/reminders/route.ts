import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { sendAppointmentReminder } from "@/lib/resend/emails";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Called by Vercel Cron — runs every hour
export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();

  // Find confirmed appointments in the 24–25h window or 47–48h window that haven't been reminded
  const windows = [
    { hoursUntil: 24, from: addHours(now, 23.5), to: addHours(now, 24.5) },
    { hoursUntil: 48, from: addHours(now, 47.5), to: addHours(now, 48.5) },
  ];

  let sent = 0;

  for (const { hoursUntil, from, to } of windows) {
    const { data: appointments } = await supabase
      .from("appointments")
      .select("*, clients(full_name, email), profiles(display_name, instagram)")
      .eq("status", "confirmed")
      .eq("reminder_sent", false)
      .gte("start_time", from.toISOString())
      .lte("start_time", to.toISOString());

    if (!appointments) continue;

    for (const appt of appointments) {
      const client = (appt as any).clients;
      const profile = (appt as any).profiles;
      if (!client?.email) continue;

      try {
        await sendAppointmentReminder({
          clientEmail: client.email,
          clientName: client.full_name,
          artistName: profile?.display_name ?? "your artist",
          artistInstagram: profile?.instagram ?? null,
          startTime: new Date(appt.start_time),
          hoursUntil,
        });

        // Only mark as reminded after the 24h one (final reminder)
        if (hoursUntil <= 24) {
          await supabase.from("appointments").update({ reminder_sent: true }).eq("id", appt.id);
        }
        sent++;
      } catch (err) {
        console.error(`Failed to send reminder for appointment ${appt.id}:`, err);
      }
    }
  }

  return NextResponse.json({ ok: true, sent });
}

function addHours(date: Date, hours: number): Date {
  return new Date(date.getTime() + hours * 60 * 60 * 1000);
}
