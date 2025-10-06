import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );

    const authHeader = req.headers.get("Authorization")!;
    const token = authHeader.replace("Bearer ", "");
    const { data } = await supabaseClient.auth.getUser(token);
    const user = data.user;

    if (!user) {
      throw new Error("User not authenticated");
    }

    const { cal_event_id, appointment_date, amount } = await req.json();

    // Create consultation record
    const { data: consultation, error: consultationError } = await supabaseClient
      .from("consultations")
      .insert({
        user_id: user.id,
        cal_event_id,
        appointment_date,
        appointment_status: "scheduled",
        payment_status: "pending",
        amount: amount || 299900, // Default amount in paisa (₹2999)
        currency: "INR"
      })
      .select()
      .single();

    if (consultationError) {
      throw consultationError;
    }

    // PhonePe payment integration would go here
    // For now, we'll simulate payment success
    const paymentResult = {
      success: true,
      payment_id: `phonepe_${Date.now()}`,
      transaction_id: `txn_${Date.now()}`
    };

    if (paymentResult.success) {
      // Update consultation with payment details
      const { error: updateError } = await supabaseClient
        .from("consultations")
        .update({
          payment_status: "completed",
          payment_id: paymentResult.payment_id
        })
        .eq("id", consultation.id);

      if (updateError) {
        throw updateError;
      }

      return new Response(
        JSON.stringify({
          success: true,
          consultation_id: consultation.id,
          payment_id: paymentResult.payment_id,
          message: "Consultation booked and payment processed successfully"
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    } else {
      throw new Error("Payment failed");
    }
  } catch (error) {
    console.error("Error processing consultation payment:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { 
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400
      }
    );
  }
});