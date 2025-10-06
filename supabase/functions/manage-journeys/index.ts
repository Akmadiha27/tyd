// Journey management endpoints
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Create Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    // Get the current user
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser()
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const url = new URL(req.url)
    const path = url.pathname

    if (req.method === 'POST' && path.endsWith('/journeys')) {
      // Create new journey
      const { plan_slug, metadata = {} } = await req.json()

      if (!plan_slug) {
        return new Response(
          JSON.stringify({ error: 'plan_slug is required' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      // Validate plan_slug
      const validPlans = ['fertility', 'premium']
      if (!validPlans.includes(plan_slug)) {
        return new Response(
          JSON.stringify({ error: 'Invalid plan_slug. Only fertility and premium plans support journeys.' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      // Check if user already has an active journey for this plan
      const { data: existingJourney } = await supabaseClient
        .from('journeys')
        .select('id')
        .eq('user_id', user.id)
        .eq('plan_slug', plan_slug)
        .eq('status', 'active')
        .single()

      if (existingJourney) {
        return new Response(
          JSON.stringify({ error: 'User already has an active journey for this plan' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      // Create journey
      const { data: journey, error: journeyError } = await supabaseClient
        .from('journeys')
        .insert({
          user_id: user.id,
          plan_slug,
          start_date: new Date().toISOString().split('T')[0],
          status: 'active',
          metadata
        })
        .select()
        .single()

      if (journeyError) {
        console.error('Journey creation error:', journeyError)
        return new Response(
          JSON.stringify({ error: 'Failed to create journey' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      // Log admin action
      try {
        await supabaseClient.rpc('log_admin_action', {
          action_name: 'journey_started',
          action_details: {
            user_id: user.id,
            journey_id: journey.id,
            plan_slug
          }
        })
      } catch (logError) {
        console.warn('Failed to log admin action:', logError)
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          journey_id: journey.id,
          message: 'Journey started successfully' 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (req.method === 'POST' && path.includes('/daily-log')) {
      // Add daily log entry
      const journeyId = path.split('/')[2] // Extract journey ID from path
      const { log_date, metrics = {}, notes } = await req.json()

      if (!journeyId || !log_date) {
        return new Response(
          JSON.stringify({ error: 'journey_id and log_date are required' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      // Verify journey belongs to user
      const { data: journey, error: journeyError } = await supabaseClient
        .from('journeys')
        .select('id, user_id')
        .eq('id', journeyId)
        .eq('user_id', user.id)
        .single()

      if (journeyError || !journey) {
        return new Response(
          JSON.stringify({ error: 'Journey not found or access denied' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      // Create or update daily log
      const { data: dailyLog, error: logError } = await supabaseClient
        .from('daily_logs')
        .upsert({
          journey_id: journeyId,
          log_date,
          metrics,
          notes
        })
        .select()
        .single()

      if (logError) {
        console.error('Daily log error:', logError)
        return new Response(
          JSON.stringify({ error: 'Failed to save daily log' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          log_id: dailyLog.id,
          message: 'Daily log saved successfully' 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (req.method === 'GET' && path.includes('/journeys')) {
      // Get user's journeys
      const { data: journeys, error: journeysError } = await supabaseClient
        .from('journeys')
        .select(`
          *,
          daily_logs(*)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (journeysError) {
        console.error('Journeys fetch error:', journeysError)
        return new Response(
          JSON.stringify({ error: 'Failed to fetch journeys' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          journeys 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Journey management error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
