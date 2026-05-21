import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = process.env.RESEND_FROM_EMAIL ?? "noreply@inkflow.app";

export async function sendBookingConfirmation({
  clientEmail,
  clientName,
  artistName,
  startTime,
  depositAmount,
  bookingId,
}: {
  clientEmail: string;
  clientName: string;
  artistName: string;
  startTime: Date;
  depositAmount: number;
  bookingId: string;
}) {
  const date = startTime.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  const time = startTime.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

  return resend.emails.send({
    from: FROM,
    to: clientEmail,
    subject: `Your tattoo appointment with ${artistName} is confirmed`,
    html: `
      <div style="font-family:sans-serif;max-width:500px;margin:0 auto;background:#0a0a0a;color:#fff;padding:32px;border-radius:12px">
        <h1 style="color:#6366f1;margin-bottom:8px">You're booked.</h1>
        <p style="color:#a1a1aa">Hey ${clientName}, your appointment is confirmed.</p>
        <hr style="border-color:#27272a;margin:24px 0"/>
        <p><strong>Artist:</strong> ${artistName}</p>
        <p><strong>Date:</strong> ${date}</p>
        <p><strong>Time:</strong> ${time}</p>
        <p><strong>Deposit paid:</strong> $${depositAmount}</p>
        <hr style="border-color:#27272a;margin:24px 0"/>
        <p style="color:#a1a1aa;font-size:14px">You'll receive a reminder 24 hours before your appointment. If you need to reschedule, contact your artist directly.</p>
        <p style="color:#52525b;font-size:12px;margin-top:32px">Powered by InkFlow</p>
      </div>
    `,
  });
}

export async function sendAppointmentReminder({
  clientEmail,
  clientName,
  artistName,
  artistInstagram,
  startTime,
  hoursUntil,
}: {
  clientEmail: string;
  clientName: string;
  artistName: string;
  artistInstagram: string | null;
  startTime: Date;
  hoursUntil: number;
}) {
  const date = startTime.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  const time = startTime.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const label = hoursUntil <= 24 ? "tomorrow" : "in 2 days";

  return resend.emails.send({
    from: FROM,
    to: clientEmail,
    subject: `Reminder: Tattoo appointment ${label} with ${artistName}`,
    html: `
      <div style="font-family:sans-serif;max-width:500px;margin:0 auto;background:#0a0a0a;color:#fff;padding:32px;border-radius:12px">
        <h1 style="color:#6366f1;margin-bottom:8px">See you ${label}.</h1>
        <p style="color:#a1a1aa">Hey ${clientName}, just a reminder about your upcoming appointment.</p>
        <hr style="border-color:#27272a;margin:24px 0"/>
        <p><strong>Artist:</strong> ${artistName}${artistInstagram ? ` (@${artistInstagram})` : ""}</p>
        <p><strong>Date:</strong> ${date}</p>
        <p><strong>Time:</strong> ${time}</p>
        <hr style="border-color:#27272a;margin:24px 0"/>
        <p style="color:#a1a1aa;font-size:14px">Please arrive on time and bring any reference images you'd like to discuss.</p>
        <p style="color:#52525b;font-size:12px;margin-top:32px">Powered by InkFlow</p>
      </div>
    `,
  });
}
