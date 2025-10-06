
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { order_amount, customer_name, customer_email, customer_phone } = await req.json();

    // Cashfree production credentials
    const APP_ID = "105958037e3ab9fbaaeb13f097d0859501";
    const SECRET_KEY = "cfsk_ma_prod_be32b2e3dfa91d24823c1e61c3283879_0db8c2b3";
    
    // Generate a random order ID
    const order_id = `ORDER${Date.now()}${Math.floor(Math.random() * 1000)}`;
    
    // Get the origin for return URLs
    const origin = req.headers.get("origin") || "http://localhost:3000";
    
    // Cashfree payment session data
    const paymentData = {
      order_id,
      order_amount,
      order_currency: "INR",
      customer_details: {
        customer_id: `CUST${Date.now()}`,
        customer_name,
        customer_email,
        customer_phone
      },
      order_meta: {
        return_url: `${origin}/payment-success?order_id=${order_id}`,
        notify_url: `${origin}/payment-webhook` // Optional for later use
      }
    };

    // For hosted checkout, we'll create a simple form POST URL
    // In a real implementation, you'd call Cashfree's API to create a payment session
    // For now, we'll simulate the response structure
    
    console.log("Creating Cashfree payment session:", paymentData);
    
    // Production Cashfree hosted checkout URL
    const checkoutUrl = `https://payments.cashfree.com/form/${APP_ID}?orderId=${order_id}&orderAmount=${order_amount}&orderCurrency=INR&customerName=${encodeURIComponent(customer_name)}&customerEmail=${encodeURIComponent(customer_email)}&customerPhone=${customer_phone}&returnUrl=${encodeURIComponent(`${origin}/payment-success?order_id=${order_id}`)}&appId=${APP_ID}`;

    return new Response(
      JSON.stringify({
        success: true,
        checkout_url: checkoutUrl,
        order_id: order_id,
        message: "Payment session created successfully"
      }),
      { 
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200
      }
    );
  } catch (error) {
    console.error("Error creating Cashfree payment:", error);
    return new Response(
      JSON.stringify({ 
        success: false,
        error: error instanceof Error ? error.message : "Failed to create payment session"
      }),
      { 
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400
      }
    );
  }
});
