export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type AppointmentStatus = "pending" | "confirmed" | "completed" | "cancelled" | "no_show";
export type SubscriptionPlan = "free" | "solo_pro" | "studio";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          display_name: string | null;
          slug: string | null;
          avatar_url: string | null;
          bio: string | null;
          instagram: string | null;
          styles: string[] | null;
          deposit_amount: number;
          booking_buffer_hours: number;
          stripe_acct_id: string | null;
          stripe_cust_id: string | null;
          plan: SubscriptionPlan;
          onboarding_complete: boolean;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["profiles"]["Row"], "created_at"> & { created_at?: string };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
      };
      clients: {
        Row: {
          id: string;
          artist_id: string;
          full_name: string;
          email: string | null;
          phone: string | null;
          instagram: string | null;
          allergies: string | null;
          skin_notes: string | null;
          session_count: number;
          total_spent: number;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["clients"]["Row"], "id" | "created_at" | "session_count" | "total_spent"> & { id?: string; created_at?: string; session_count?: number; total_spent?: number };
        Update: Partial<Database["public"]["Tables"]["clients"]["Insert"]>;
      };
      appointments: {
        Row: {
          id: string;
          artist_id: string;
          client_id: string;
          start_time: string;
          end_time: string;
          status: AppointmentStatus;
          deposit_amount: number | null;
          total_price: number | null;
          description: string | null;
          placement: string | null;
          size: string | null;
          reference_urls: string[] | null;
          payment_intent: string | null;
          reminder_sent: boolean;
          notes: string | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["appointments"]["Row"], "id" | "created_at" | "reminder_sent"> & { id?: string; created_at?: string; reminder_sent?: boolean };
        Update: Partial<Database["public"]["Tables"]["appointments"]["Insert"]>;
      };
      portfolio_items: {
        Row: {
          id: string;
          artist_id: string;
          image_url: string;
          style_tags: string[] | null;
          is_featured: boolean;
          is_flash: boolean;
          flash_price: number | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["portfolio_items"]["Row"], "id" | "created_at" | "is_featured" | "is_flash"> & { id?: string; created_at?: string; is_featured?: boolean; is_flash?: boolean };
        Update: Partial<Database["public"]["Tables"]["portfolio_items"]["Insert"]>;
      };
    };
  };
}

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Client = Database["public"]["Tables"]["clients"]["Row"];
export type Appointment = Database["public"]["Tables"]["appointments"]["Row"];
export type PortfolioItem = Database["public"]["Tables"]["portfolio_items"]["Row"];
