// Supabase Edge Function for OCR Processing
// This function processes uploaded files and extracts text using OCR

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface OCRJob {
  id: string;
  source: 'prescription' | 'premium_doc' | 'other';
  file_id: string;
  status: 'pending' | 'processing' | 'done' | 'error';
  provider: 'tesseract' | 'google' | 'aws' | 'ocr_space';
}

interface ProcessOCRRequest {
  job_id: string;
  file_path: string;
  provider?: string;
}

// Mock OCR processing function (replace with actual OCR implementation)
async function processOCR(filePath: string, provider: string = 'tesseract'): Promise<string> {
  // In a real implementation, you would:
  // 1. Download the file from Supabase Storage
  // 2. Process it with the specified OCR provider
  // 3. Return the extracted text
  
  // For now, we'll simulate processing time and return mock text
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  const mockTexts = {
    prescription: `Prescription Details:
    Patient: John Doe
    Date: ${new Date().toLocaleDateString()}
    Medication: Amoxicillin 500mg
    Dosage: Take 1 tablet twice daily
    Duration: 7 days
    Doctor: Dr. Smith
    Pharmacy: ABC Pharmacy`,
    
    premium_doc: `Medical Report:
    Patient: Jane Smith
    Date: ${new Date().toLocaleDateString()}
    Lab Results:
    - Blood Pressure: 120/80
    - Heart Rate: 72 bpm
    - Cholesterol: 180 mg/dL
    - Blood Sugar: 95 mg/dL
    
    Doctor's Notes:
    Patient shows improvement in overall health.
    Continue current medication regimen.
    Follow up in 3 months.`,
    
    other: `Document Content:
    This is a sample OCR result for a general document.
    The text has been extracted using ${provider} OCR provider.
    Processing completed successfully.`
  };
  
  return mockTexts[filePath.includes('prescription') ? 'prescription' : 
                   filePath.includes('medical') ? 'premium_doc' : 'other'];
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    const { job_id, file_path, provider = 'tesseract' }: ProcessOCRRequest = await req.json()

    if (!job_id || !file_path) {
      return new Response(
        JSON.stringify({ error: 'Missing required parameters' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Update job status to processing
    const { error: updateError } = await supabaseClient
      .from('ocr_jobs')
      .update({ 
        status: 'processing',
        started_at: new Date().toISOString()
      })
      .eq('id', job_id)

    if (updateError) {
      throw updateError
    }

    try {
      // Process the file with OCR
      const extractedText = await processOCR(file_path, provider)
      
      // Update job status to done with results
      const { error: completeError } = await supabaseClient
        .from('ocr_jobs')
        .update({ 
          status: 'done',
          finished_at: new Date().toISOString(),
          result: {
            text: extractedText,
            provider: provider,
            confidence: 0.95,
            processing_time: 2000
          }
        })
        .eq('id', job_id)

      if (completeError) {
        throw completeError
      }

      // Update the source table with OCR results
      const sourceTable = file_path.includes('prescription') ? 'discovery_prescriptions' : 'premium_progress'
      const sourceField = file_path.includes('prescription') ? 'ocr_text' : 'ocr_text'
      
      const { error: sourceUpdateError } = await supabaseClient
        .from(sourceTable)
        .update({ 
          ocr_text: extractedText,
          ocr_status: 'done'
        })
        .eq('id', file_path.split('/')[1]) // Assuming file path contains the record ID

      if (sourceUpdateError) {
        console.error('Error updating source table:', sourceUpdateError)
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          job_id,
          extracted_text: extractedText,
          provider 
        }),
        { 
          status: 200, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )

    } catch (processingError) {
      // Update job status to error
      await supabaseClient
        .from('ocr_jobs')
        .update({ 
          status: 'error',
          finished_at: new Date().toISOString(),
          result: {
            error: processingError.message,
            provider: provider
          }
        })
        .eq('id', job_id)

      throw processingError
    }

  } catch (error) {
    console.error('OCR processing error:', error)
    
    return new Response(
      JSON.stringify({ 
        error: error.message || 'OCR processing failed',
        details: error.toString()
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})