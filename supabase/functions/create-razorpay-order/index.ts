import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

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
    console.log('Received request body:', JSON.stringify(requestBody, null, 2))
    
    const { amount, currency = 'INR', receipt, notes } = requestBody

    // Validate required parameters
    if (!amount || typeof amount !== 'number' || amount <= 0) {
      throw new Error(`Invalid amount: ${amount}. Must be a positive number.`)
    }

    if (!receipt || typeof receipt !== 'string' || receipt.trim().length === 0) {
      throw new Error(`Invalid receipt: ${receipt}. Must be a non-empty string.`)
    }

    console.log('Validated parameters:', { amount, currency, receipt, notes })

    const RAZORPAY_KEY_ID = Deno.env.get('RAZORPAY_KEY_ID')
    const RAZORPAY_SECRET_KEY = Deno.env.get('RAZORPAY_SECRET_KEY')

    if (!RAZORPAY_KEY_ID || !RAZORPAY_SECRET_KEY) {
      throw new Error('Razorpay credentials not configured')
    }

    const auth = btoa(`${RAZORPAY_KEY_ID}:${RAZORPAY_SECRET_KEY}`)

    const orderData = {
      amount: Math.round(amount * 100), // Convert to paise and ensure integer
      currency,
      receipt: receipt.trim(),
      notes
    }

    console.log('Creating Razorpay order with data:', JSON.stringify(orderData, null, 2))

    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(orderData)
    })

    console.log('Razorpay API response status:', response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Razorpay API error:', errorText)
      throw new Error(`Razorpay API error (${response.status}): ${errorText}`)
    }

    const order = await response.json()
    console.log('Razorpay order created successfully:', order.id)

    return new Response(
      JSON.stringify({ 
        success: true, 
        order,
        key_id: RAZORPAY_KEY_ID 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )
  } catch (error) {
    console.error('Error creating Razorpay order:', error)
    
    // Provide more specific error messages
    let errorMessage = 'Failed to create payment order'
    if (error instanceof Error) {
      errorMessage = error.message
    }
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: errorMessage,
        details: error instanceof Error ? error.stack : undefined
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      },
    )
  }
})