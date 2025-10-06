// Assessment submission endpoint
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

    const { plan_slug, question_set_id, answers } = await req.json()

    if (!plan_slug || !question_set_id || !answers || !Array.isArray(answers)) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: plan_slug, question_set_id, answers' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Validate plan_slug
    const validPlans = ['mizaj', 'discovery', 'fertility', 'premium']
    if (!validPlans.includes(plan_slug)) {
      return new Response(
        JSON.stringify({ error: 'Invalid plan_slug' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Create assessment record
    const { data: assessment, error: assessmentError } = await supabaseClient
      .from('assessments')
      .insert({
        user_id: user.id,
        plan_slug,
        question_set_id,
        submitted_at: new Date().toISOString()
      })
      .select()
      .single()

    if (assessmentError) {
      console.error('Assessment creation error:', assessmentError)
      return new Response(
        JSON.stringify({ error: 'Failed to create assessment' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Insert assessment answers
    const answerInserts = answers.map((answer: any) => ({
      assessment_id: assessment.id,
      question_id: answer.question_id,
      answer: answer.answer,
      score: answer.score || null
    }))

    const { error: answersError } = await supabaseClient
      .from('assessment_answers')
      .insert(answerInserts)

    if (answersError) {
      console.error('Assessment answers error:', answersError)
      return new Response(
        JSON.stringify({ error: 'Failed to save assessment answers' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Log admin action if this is a new assessment
    try {
      await supabaseClient.rpc('log_admin_action', {
        action_name: 'assessment_submitted',
        action_details: {
          user_id: user.id,
          plan_slug,
          assessment_id: assessment.id,
          answers_count: answers.length
        }
      })
    } catch (logError) {
      console.warn('Failed to log admin action:', logError)
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        assessment_id: assessment.id,
        message: 'Assessment submitted successfully' 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Assessment submission error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
