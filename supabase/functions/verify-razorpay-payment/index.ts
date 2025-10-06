import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { createHmac } from "https://deno.land/std@0.168.0/node/crypto.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const requestBody = await req.json()
    console.log('Received payment verification request:', JSON.stringify(requestBody, null, 2))
    
    const { 
      razorpay_payment_id, 
      razorpay_order_id, 
      razorpay_signature,
      consultation_data
    } = requestBody

    // Validate required parameters
    if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
      throw new Error('Missing required payment parameters')
    }

    if (!consultation_data || !consultation_data.user_id || !consultation_data.plan || !consultation_data.amount) {
      throw new Error('Missing consultation data')
    }

    const RAZORPAY_SECRET_KEY = Deno.env.get('RAZORPAY_SECRET_KEY')

    if (!RAZORPAY_SECRET_KEY) {
      throw new Error('Razorpay secret key not configured')
    }

    console.log('Verifying signature for order:', razorpay_order_id)

    // Verify signature
    const text = razorpay_order_id + "|" + razorpay_payment_id
    const expectedSignature = createHmac('sha256', RAZORPAY_SECRET_KEY)
      .update(text)
      .digest('hex')

    if (expectedSignature !== razorpay_signature) {
      throw new Error('Invalid payment signature')
    }

    console.log('Payment signature verified successfully')

    // Create Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    // Get plan names mapping
    const planNames = {
      'mizaj': 'Mizaj Assessment',
      'discovery': 'Discovery Plan', 
      'fertility': 'Fertility Plan',
      'premium': 'Premium Plan'
    };

    // Store payment record with correct schema
    const { data: payment, error: paymentError } = await supabase
      .from('payments')
      .insert({
        user_id: consultation_data.user_id,
        razorpay_payment_id,
        razorpay_order_id,
        razorpay_signature,
        amount: consultation_data.amount,
        currency: 'INR',
        status: 'completed',
        plan_type: consultation_data.plan,
        plan_name: planNames[consultation_data.plan as keyof typeof planNames] || consultation_data.plan,
        payment_method: 'razorpay'
      })
      .select()
      .single()

    if (paymentError) {
      console.error('Error storing payment:', paymentError)
      throw new Error(`Failed to store payment record: ${paymentError.message}`)
    }

    console.log('Payment stored successfully:', payment.id)

    return new Response(
      JSON.stringify({ 
        success: true, 
        payment_id: payment.id,
        message: 'Payment verified successfully'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )
  } catch (error) {
    console.error('Error verifying payment:', error)
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      },
    )
  }
})