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

    const { 
      assessment_data, 
      mizaj_result, 
      recommendations, 
      consultation_id, 
      is_post_consultation = false 
    } = await req.json();

    // Save mizaj assessment
    const { data: assessment, error: assessmentError } = await supabaseClient
      .from("mizaj_assessments")
      .insert({
        user_id: user.id,
        consultation_id,
        assessment_data,
        mizaj_result,
        recommendations,
        is_post_consultation
      })
      .select()
      .single();

    if (assessmentError) {
      throw assessmentError;
    }

    // If this is a post-consultation assessment, unlock features based on treatment plan
    if (is_post_consultation && consultation_id) {
      const { data: consultation } = await supabaseClient
        .from("consultations")
        .select("treatment_plan")
        .eq("id", consultation_id)
        .single();

      if (consultation?.treatment_plan === "infertility") {
        // Unlock infertility treatment features
        const features_unlocked = {
          fertile_phase_tracker: true,
          cycle_care: true,
          ovulatory_symptom_indicators: true,
          mizaj_assessment: true
        };

        const { error: updateError } = await supabaseClient
          .from("consultations")
          .update({ features_unlocked })
          .eq("id", consultation_id);

        if (updateError) {
          console.error("Error updating consultation features:", updateError);
        }
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        assessment_id: assessment.id,
        message: "Mizaj assessment saved successfully"
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error saving mizaj assessment:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { 
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400
      }
    );
  }
});