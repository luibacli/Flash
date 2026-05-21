import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe/client";
import { createClient } from "@supabase/supabase-js";
import { sendBookingConfirmation } from "@/lib/resend/emails";
import Stripe from "stripe";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature")!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    return NextResponse.json({ error: "Webhook signature invalid" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const appointmentId = session.metadata?.appointment_id;
    if (!appointmentId) return NextResponse.json({ ok: true });

    // Confirm the appointment
    await supabase
      .from("appointments")
      .update({ status: "confirmed" })
      .eq("id", appointmentId);

    // Fetch appointment + client + artist for confirmation email
    const { data: appt } = await supabase
      .from("appointments")
      .select("*, clients(full_name, email), profiles(display_name, instagram)")
      .eq("id", appointmentId)
      .single();

    if (appt && (appt as any).clients?.email) {
      await sendBookingConfirmation({
        clientEmail: (appt as any).clients.email,
        clientName: (appt as any).clients.full_name,
        artistName: (appt as any).profiles?.display_name ?? "your artist",
        startTime: new Date(appt.start_time),
        depositAmount: appt.deposit_amount ?? 0,
        bookingId: appointmentId,
      });
    }
  }

  if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
    const sub = event.data.object as Stripe.Subscription;
    const customerId = sub.customer as string;

    const plan = sub.status === "active"
      ? (sub.items.data[0]?.price.id === process.env.STRIPE_STUDIO_PRICE_ID ? "studio" : "solo_pro")
      : "free";

    await supabase
      .from("profiles")
      .update({ plan })
      .eq("stripe_cust_id", customerId);
  }

  return NextResponse.json({ ok: true });
}
