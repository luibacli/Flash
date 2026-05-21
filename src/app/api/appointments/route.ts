import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { stripe } from "@/lib/stripe/client";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { slug, full_name, email, phone, instagram, description, placement, size, preferred_date } = body;

    if (!slug || !full_name || !email || !description) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Get artist profile
    const { data: profile } = await supabase
      .from("profiles")
      .select("id, display_name, deposit_amount, stripe_acct_id, plan")
      .eq("slug", slug)
      .eq("onboarding_complete", true)
      .single();

    if (!profile) {
      return NextResponse.json({ error: "Artist not found" }, { status: 404 });
    }

    if (!profile.stripe_acct_id) {
      return NextResponse.json({ error: "Artist has not connected Stripe yet" }, { status: 400 });
    }

    // Check plan booking limits
    if (profile.plan === "free") {
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);
      const { count } = await supabase
        .from("appointments")
        .select("*", { count: "exact", head: true })
        .eq("artist_id", profile.id)
        .gte("created_at", startOfMonth.toISOString());
      if ((count ?? 0) >= 10) {
        return NextResponse.json({ error: "Artist has reached their monthly booking limit" }, { status: 403 });
      }
    }

    // Upsert client
    const { data: client } = await supabase
      .from("clients")
      .upsert({ artist_id: profile.id, full_name, email, phone, instagram }, { onConflict: "artist_id,email" })
      .select()
      .single();

    // Parse preferred date
    const startTime = preferred_date
      ? new Date(`${preferred_date}T10:00:00`)
      : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const endTime = new Date(startTime.getTime() + 2 * 60 * 60 * 1000);

    // Create pending appointment
    const { data: appointment } = await supabase
      .from("appointments")
      .insert({
        artist_id: profile.id,
        client_id: client?.id ?? null,
        start_time: startTime.toISOString(),
        end_time: endTime.toISOString(),
        status: "pending",
        deposit_amount: profile.deposit_amount,
        description,
        placement,
        size,
      })
      .select()
      .single();

    if (!appointment) {
      return NextResponse.json({ error: "Failed to create appointment" }, { status: 500 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

    // Create Stripe Checkout Session with destination charge
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            unit_amount: Math.round(profile.deposit_amount * 100),
            product_data: {
              name: `Tattoo deposit — ${profile.display_name}`,
              description: `Deposit for: ${description.slice(0, 80)}`,
            },
          },
          quantity: 1,
        },
      ],
      customer_email: email,
      metadata: {
        appointment_id: appointment.id,
        artist_id: profile.id,
        client_name: full_name,
      },
      payment_intent_data: {
        transfer_data: { destination: profile.stripe_acct_id },
        metadata: { appointment_id: appointment.id },
      },
      success_url: `${appUrl}/${slug}/book/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/${slug}/book`,
    });

    // Store payment intent reference
    await supabase
      .from("appointments")
      .update({ payment_intent: session.payment_intent as string })
      .eq("id", appointment.id);

    return NextResponse.json({ checkoutUrl: session.url });
  } catch (err: unknown) {
    console.error("Appointment creation error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal server error" },
      { status: 500 }
    );
  }
}
