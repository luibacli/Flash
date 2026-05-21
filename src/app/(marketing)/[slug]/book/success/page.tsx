import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";

export default async function BookingSuccessPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-sm w-full text-center space-y-6">
        <CheckCircle2 className="w-16 h-16 text-indigo-500 mx-auto" />
        <div>
          <h1 className="text-2xl font-bold">You're booked!</h1>
          <p className="text-zinc-400 mt-2 text-sm">
            Your deposit was paid successfully. Check your email for a confirmation — you'll also get a reminder before your appointment.
          </p>
        </div>
        <Link href={`/${slug}`}>
          <Button variant="outline" className="border-zinc-700">← Back to artist page</Button>
        </Link>
      </div>
    </div>
  );
}
