// Prescription upload endpoint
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

    // Parse multipart form data
    const formData = await req.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return new Response(
        JSON.stringify({ error: 'No file provided' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Validate file
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']
    const maxSize = 10 * 1024 * 1024 // 10MB

    if (!allowedTypes.includes(file.type)) {
      return new Response(
        JSON.stringify({ error: 'Invalid file type. Only JPG, PNG, and PDF files are allowed.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (file.size > maxSize) {
      return new Response(
        JSON.stringify({ error: 'File too large. Maximum size is 10MB.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Generate unique filename
    const fileExt = file.name.split('.').pop()
    const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
    
    // Upload file to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabaseClient.storage
      .from('prescriptions')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false
      })

    if (uploadError) {
      console.error('File upload error:', uploadError)
      return new Response(
        JSON.stringify({ error: 'Failed to upload file' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Create prescription record
    const { data: prescription, error: prescriptionError } = await supabaseClient
      .from('prescriptions')
      .insert({
        user_id: user.id,
        filename: file.name,
        storage_path: uploadData.path,
        uploaded_at: new Date().toISOString(),
        ocr_status: 'pending',
        metadata: {
          file_size: file.size,
          file_type: file.type,
          upload_timestamp: new Date().toISOString()
        }
      })
      .select()
      .single()

    if (prescriptionError) {
      console.error('Prescription creation error:', prescriptionError)
      return new Response(
        JSON.stringify({ error: 'Failed to create prescription record' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Create OCR job
    const { data: ocrJob, error: ocrJobError } = await supabaseClient
      .from('ocr_jobs')
      .insert({
        source: 'prescription',
        file_id: prescription.id,
        provider: Deno.env.get('OCR_PROVIDER') || 'tesseract',
        status: 'pending',
        created_at: new Date().toISOString()
      })
      .select()
      .single()

    if (ocrJobError) {
      console.error('OCR job creation error:', ocrJobError)
      // Don't fail the request, just log the error
    }

    // Update prescription with OCR job ID
    if (ocrJob) {
      await supabaseClient
        .from('prescriptions')
        .update({ ocr_job_id: ocrJob.id })
        .eq('id', prescription.id)
    }

    // Log admin action
    try {
      await supabaseClient.rpc('log_admin_action', {
        action_name: 'prescription_uploaded',
        action_details: {
          user_id: user.id,
          prescription_id: prescription.id,
          filename: file.name,
          file_size: file.size,
          ocr_job_id: ocrJob?.id
        }
      })
    } catch (logError) {
      console.warn('Failed to log admin action:', logError)
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        prescription_id: prescription.id,
        ocr_job_id: ocrJob?.id,
        message: 'Prescription uploaded successfully. OCR processing will begin shortly.' 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Prescription upload error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
