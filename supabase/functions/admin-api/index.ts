// Admin Dashboard API endpoints
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Admin email verification
async function verifyAdminAccess(supabaseClient: any, userEmail: string): Promise<boolean> {
  try {
    const { data: adminEmail } = await supabaseClient
      .from('admin_emails')
      .select('email')
      .eq('email', userEmail.toLowerCase())
      .eq('is_active', true)
      .single()

    return !!adminEmail
  } catch {
    // Fallback to environment variable check
    const adminEmails = Deno.env.get('ADMIN_EMAILS')?.split(',') || []
    return adminEmails.includes(userEmail.toLowerCase())
  }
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
    if (authError || !user?.email) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Verify admin access
    const isAdmin = await verifyAdminAccess(supabaseClient, user.email)
    if (!isAdmin) {
      return new Response(
        JSON.stringify({ error: 'Admin access required' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const url = new URL(req.url)
    const path = url.pathname

    if (req.method === 'GET' && path.endsWith('/admin/dashboard')) {
      // Get dashboard KPIs
      const [
        totalUsers,
        activeJourneys,
        pendingOCRJobs,
        recentAssessments
      ] = await Promise.all([
        supabaseClient.from('profiles').select('id', { count: 'exact' }),
        supabaseClient.from('journeys').select('id', { count: 'exact' }).eq('status', 'active'),
        supabaseClient.from('ocr_jobs').select('id', { count: 'exact' }).eq('status', 'pending'),
        supabaseClient.from('assessments').select('id', { count: 'exact' })
          .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
      ])

      const kpis = {
        total_users: totalUsers.count || 0,
        active_journeys: activeJourneys.count || 0,
        pending_ocr_jobs: pendingOCRJobs.count || 0,
        new_assessments_7d: recentAssessments.count || 0
      }

      return new Response(
        JSON.stringify({ success: true, kpis }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (req.method === 'GET' && path.endsWith('/admin/users')) {
      // Get users list with pagination and filters
      const searchParams = url.searchParams
      const page = parseInt(searchParams.get('page') || '1')
      const limit = parseInt(searchParams.get('limit') || '20')
      const search = searchParams.get('search') || ''
      const planFilter = searchParams.get('plan')

      let query = supabaseClient
        .from('profiles')
        .select(`
          *,
          plans(name, slug),
          journeys(status, plan_slug),
          assessments(id),
          prescriptions(id)
        `)
        .order('created_at', { ascending: false })
        .range((page - 1) * limit, page * limit - 1)

      if (search) {
        query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`)
      }

      if (planFilter) {
        query = query.eq('plan_id', planFilter)
      }

      const { data: users, error: usersError } = await query

      if (usersError) {
        console.error('Users fetch error:', usersError)
        return new Response(
          JSON.stringify({ error: 'Failed to fetch users' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      return new Response(
        JSON.stringify({ success: true, users }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (req.method === 'GET' && path.includes('/admin/user/')) {
      // Get specific user details
      const userId = path.split('/').pop()
      
      if (!userId) {
        return new Response(
          JSON.stringify({ error: 'User ID required' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      const { data: user, error: userError } = await supabaseClient
        .from('profiles')
        .select(`
          *,
          plans(*),
          journeys(*),
          assessments(*),
          prescriptions(*),
          daily_logs(*)
        `)
        .eq('id', userId)
        .single()

      if (userError) {
        console.error('User fetch error:', userError)
        return new Response(
          JSON.stringify({ error: 'User not found' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      return new Response(
        JSON.stringify({ success: true, user }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (req.method === 'GET' && path.endsWith('/admin/ocr')) {
      // Get OCR jobs management
      const searchParams = url.searchParams
      const status = searchParams.get('status')
      const page = parseInt(searchParams.get('page') || '1')
      const limit = parseInt(searchParams.get('limit') || '20')

      let query = supabaseClient
        .from('ocr_jobs')
        .select(`
          *,
          prescriptions!inner(*)
        `)
        .order('created_at', { ascending: false })
        .range((page - 1) * limit, page * limit - 1)

      if (status) {
        query = query.eq('status', status)
      }

      const { data: ocrJobs, error: ocrJobsError } = await query

      if (ocrJobsError) {
        console.error('OCR jobs fetch error:', ocrJobsError)
        return new Response(
          JSON.stringify({ error: 'Failed to fetch OCR jobs' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      return new Response(
        JSON.stringify({ success: true, ocrJobs }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (req.method === 'POST' && path.includes('/admin/ocr/retry')) {
      // Retry OCR job
      const jobId = path.split('/').pop()
      
      if (!jobId) {
        return new Response(
          JSON.stringify({ error: 'OCR job ID required' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      const { error: updateError } = await supabaseClient
        .from('ocr_jobs')
        .update({ 
          status: 'pending',
          retry_count: 0,
          started_at: null,
          finished_at: null,
          result: null
        })
        .eq('id', jobId)

      if (updateError) {
        console.error('OCR retry error:', updateError)
        return new Response(
          JSON.stringify({ error: 'Failed to retry OCR job' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      // Log admin action
      try {
        await supabaseClient.rpc('log_admin_action', {
          action_name: 'ocr_job_retried',
          action_details: {
            job_id: jobId,
            admin_email: user.email
          }
        })
      } catch (logError) {
        console.warn('Failed to log admin action:', logError)
      }

      return new Response(
        JSON.stringify({ success: true, message: 'OCR job queued for retry' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Admin API error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
