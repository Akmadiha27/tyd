-- CRM Schema Migration for Unaniverse
-- This migration creates all required tables for the CRM system

-- First, let's enhance the profiles table with additional fields
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS phone TEXT,
ADD COLUMN IF NOT EXISTS dob DATE,
ADD COLUMN IF NOT EXISTS gender TEXT CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say')),
ADD COLUMN IF NOT EXISTS plan_id INTEGER,
ADD COLUMN IF NOT EXISTS plan_started_at TIMESTAMPTZ;

-- Create plans table
CREATE TABLE IF NOT EXISTS public.plans (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL CHECK (slug IN ('mizaj', 'discovery', 'fertility', 'premium')),
  name TEXT NOT NULL,
  description TEXT,
  features JSONB DEFAULT '{}',
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Insert default plans
INSERT INTO public.plans (slug, name, description, features, price) VALUES
('mizaj', 'Mizaj Assessment', 'Personalized health assessment based on traditional medicine', '{"assessment": true, "recommendations": true}', 0),
('discovery', 'Discovery Plan', 'Prescription analysis and OCR processing', '{"ocr": true, "prescription_analysis": true}', 299),
('fertility', 'Fertility Plan', 'Comprehensive fertility tracking and journey management', '{"daily_tracking": true, "journey_management": true, "cycle_tracking": true}', 999),
('premium', 'Premium Plan', 'Full-featured plan with all services', '{"assessment": true, "ocr": true, "daily_tracking": true, "journey_management": true, "cycle_tracking": true, "consultation": true}', 1999)
ON CONFLICT (slug) DO NOTHING;

-- Create assessments table (enhanced version of mizaj_assessments)
CREATE TABLE IF NOT EXISTS public.assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_slug TEXT NOT NULL REFERENCES public.plans(slug),
  question_set_id TEXT NOT NULL,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create assessment_answers table
CREATE TABLE IF NOT EXISTS public.assessment_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID REFERENCES public.assessments(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL,
  answer TEXT NOT NULL,
  score INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create prescriptions table
CREATE TABLE IF NOT EXISTS public.prescriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ocr_job_id UUID,
  ocr_text TEXT,
  ocr_status TEXT DEFAULT 'pending' CHECK (ocr_status IN ('pending', 'processing', 'done', 'error')),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create ocr_jobs table
CREATE TABLE IF NOT EXISTS public.ocr_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source TEXT NOT NULL CHECK (source IN ('prescription', 'premium_doc', 'other')),
  file_id UUID REFERENCES public.prescriptions(id) ON DELETE CASCADE,
  started_at TIMESTAMPTZ,
  finished_at TIMESTAMPTZ,
  provider TEXT NOT NULL CHECK (provider IN ('tesseract', 'google', 'aws', 'ocr_space')),
  result JSONB,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'done', 'error')),
  retry_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create journeys table
CREATE TABLE IF NOT EXISTS public.journeys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_slug TEXT NOT NULL REFERENCES public.plans(slug),
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  end_date DATE,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'paused')),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create daily_logs table
CREATE TABLE IF NOT EXISTS public.daily_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  journey_id UUID REFERENCES public.journeys(id) ON DELETE CASCADE,
  log_date DATE NOT NULL,
  metrics JSONB DEFAULT '{}',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(journey_id, log_date)
);

-- Create admin_emails table
CREATE TABLE IF NOT EXISTS public.admin_emails (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  is_active BOOLEAN DEFAULT true,
  added_by TEXT,
  added_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create audit_logs table
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  details JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security on all new tables
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ocr_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journeys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for assessments
CREATE POLICY "Users can view their own assessments"
ON public.assessments 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own assessments"
ON public.assessments 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own assessments"
ON public.assessments 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create RLS policies for assessment_answers
CREATE POLICY "Users can view their own assessment answers"
ON public.assessment_answers 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.assessments 
  WHERE assessments.id = assessment_answers.assessment_id 
  AND assessments.user_id = auth.uid()
));

CREATE POLICY "Users can create their own assessment answers"
ON public.assessment_answers 
FOR INSERT 
WITH CHECK (EXISTS (
  SELECT 1 FROM public.assessments 
  WHERE assessments.id = assessment_answers.assessment_id 
  AND assessments.user_id = auth.uid()
));

CREATE POLICY "Users can update their own assessment answers"
ON public.assessment_answers 
FOR UPDATE 
USING (EXISTS (
  SELECT 1 FROM public.assessments 
  WHERE assessments.id = assessment_answers.assessment_id 
  AND assessments.user_id = auth.uid()
));

-- Create RLS policies for prescriptions
CREATE POLICY "Users can view their own prescriptions"
ON public.prescriptions 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own prescriptions"
ON public.prescriptions 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own prescriptions"
ON public.prescriptions 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create RLS policies for ocr_jobs
CREATE POLICY "Users can view their own ocr jobs"
ON public.ocr_jobs 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.prescriptions 
  WHERE prescriptions.id = ocr_jobs.file_id 
  AND prescriptions.user_id = auth.uid()
));

CREATE POLICY "Users can create their own ocr jobs"
ON public.ocr_jobs 
FOR INSERT 
WITH CHECK (EXISTS (
  SELECT 1 FROM public.prescriptions 
  WHERE prescriptions.id = ocr_jobs.file_id 
  AND prescriptions.user_id = auth.uid()
));

CREATE POLICY "Users can update their own ocr jobs"
ON public.ocr_jobs 
FOR UPDATE 
USING (EXISTS (
  SELECT 1 FROM public.prescriptions 
  WHERE prescriptions.id = ocr_jobs.file_id 
  AND prescriptions.user_id = auth.uid()
));

-- Create RLS policies for journeys
CREATE POLICY "Users can view their own journeys"
ON public.journeys 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own journeys"
ON public.journeys 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own journeys"
ON public.journeys 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create RLS policies for daily_logs
CREATE POLICY "Users can view their own daily logs"
ON public.daily_logs 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.journeys 
  WHERE journeys.id = daily_logs.journey_id 
  AND journeys.user_id = auth.uid()
));

CREATE POLICY "Users can create their own daily logs"
ON public.daily_logs 
FOR INSERT 
WITH CHECK (EXISTS (
  SELECT 1 FROM public.journeys 
  WHERE journeys.id = daily_logs.journey_id 
  AND journeys.user_id = auth.uid()
));

CREATE POLICY "Users can update their own daily logs"
ON public.daily_logs 
FOR UPDATE 
USING (EXISTS (
  SELECT 1 FROM public.journeys 
  WHERE journeys.id = daily_logs.journey_id 
  AND journeys.user_id = auth.uid()
));

-- Admin policies (only for admin emails)
CREATE POLICY "Admin can view all assessments"
ON public.assessments 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.admin_emails 
  WHERE admin_emails.email = auth.jwt() ->> 'email' 
  AND admin_emails.is_active = true
));

CREATE POLICY "Admin can view all assessment answers"
ON public.assessment_answers 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.admin_emails 
  WHERE admin_emails.email = auth.jwt() ->> 'email' 
  AND admin_emails.is_active = true
));

CREATE POLICY "Admin can view all prescriptions"
ON public.prescriptions 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.admin_emails 
  WHERE admin_emails.email = auth.jwt() ->> 'email' 
  AND admin_emails.is_active = true
));

CREATE POLICY "Admin can view all ocr jobs"
ON public.ocr_jobs 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.admin_emails 
  WHERE admin_emails.email = auth.jwt() ->> 'email' 
  AND admin_emails.is_active = true
));

CREATE POLICY "Admin can view all journeys"
ON public.journeys 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.admin_emails 
  WHERE admin_emails.email = auth.jwt() ->> 'email' 
  AND admin_emails.is_active = true
));

CREATE POLICY "Admin can view all daily logs"
ON public.daily_logs 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.admin_emails 
  WHERE admin_emails.email = auth.jwt() ->> 'email' 
  AND admin_emails.is_active = true
));

CREATE POLICY "Admin can manage admin emails"
ON public.admin_emails 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM public.admin_emails 
  WHERE admin_emails.email = auth.jwt() ->> 'email' 
  AND admin_emails.is_active = true
));

CREATE POLICY "Admin can view audit logs"
ON public.audit_logs 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.admin_emails 
  WHERE admin_emails.email = auth.jwt() ->> 'email' 
  AND admin_emails.is_active = true
));

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_assessments_updated_at
BEFORE UPDATE ON public.assessments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_prescriptions_updated_at
BEFORE UPDATE ON public.prescriptions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_ocr_jobs_updated_at
BEFORE UPDATE ON public.ocr_jobs
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_journeys_updated_at
BEFORE UPDATE ON public.journeys
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_daily_logs_updated_at
BEFORE UPDATE ON public.daily_logs
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_assessments_user_id ON public.assessments(user_id);
CREATE INDEX IF NOT EXISTS idx_assessments_plan_slug ON public.assessments(plan_slug);
CREATE INDEX IF NOT EXISTS idx_assessment_answers_assessment_id ON public.assessment_answers(assessment_id);
CREATE INDEX IF NOT EXISTS idx_prescriptions_user_id ON public.prescriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_prescriptions_ocr_status ON public.prescriptions(ocr_status);
CREATE INDEX IF NOT EXISTS idx_ocr_jobs_status ON public.ocr_jobs(status);
CREATE INDEX IF NOT EXISTS idx_ocr_jobs_file_id ON public.ocr_jobs(file_id);
CREATE INDEX IF NOT EXISTS idx_journeys_user_id ON public.journeys(user_id);
CREATE INDEX IF NOT EXISTS idx_journeys_plan_slug ON public.journeys(plan_slug);
CREATE INDEX IF NOT EXISTS idx_journeys_status ON public.journeys(status);
CREATE INDEX IF NOT EXISTS idx_daily_logs_journey_id ON public.daily_logs(journey_id);
CREATE INDEX IF NOT EXISTS idx_daily_logs_log_date ON public.daily_logs(log_date);
CREATE INDEX IF NOT EXISTS idx_admin_emails_email ON public.admin_emails(email);
CREATE INDEX IF NOT EXISTS idx_admin_emails_active ON public.admin_emails(is_active);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON public.audit_logs(actor_user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at);

-- Insert default admin emails
INSERT INTO public.admin_emails (email, added_by) VALUES
('admin@unaniverse.com', 'system'),
('support@unaniverse.com', 'system'),
('asadmohammed181105@gmail.com', 'system')
ON CONFLICT (email) DO NOTHING;

-- Create the new CRM schema tables
-- Create users_profiles table (replaces profiles with enhanced fields)
CREATE TABLE IF NOT EXISTS public.users_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  phone TEXT,
  dob DATE,
  gender TEXT CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say')),
  active_plan TEXT CHECK (active_plan IN ('mizaj', 'discovery', 'fertility', 'premium')),
  plan_started_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create mizaj_assessments table
CREATE TABLE IF NOT EXISTS public.mizaj_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  answers JSONB NOT NULL DEFAULT '{}',
  result TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create discovery_prescriptions table
CREATE TABLE IF NOT EXISTS public.discovery_prescriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  file_path TEXT NOT NULL,
  filename TEXT NOT NULL,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ocr_text TEXT,
  ocr_status TEXT DEFAULT 'pending' CHECK (ocr_status IN ('pending', 'processing', 'done', 'error')),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create fertility_progress table
CREATE TABLE IF NOT EXISTS public.fertility_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  diet_update TEXT,
  exercise_update TEXT,
  weight DECIMAL(5,2),
  notes TEXT,
  admin_feedback TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create premium_progress table
CREATE TABLE IF NOT EXISTS public.premium_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  diet_update TEXT,
  exercise_update TEXT,
  medical_report_path TEXT,
  ocr_text TEXT,
  ocr_status TEXT CHECK (ocr_status IN ('pending', 'processing', 'done', 'error')),
  weight DECIMAL(5,2),
  notes TEXT,
  admin_feedback TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on new tables
ALTER TABLE public.users_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mizaj_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discovery_prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fertility_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.premium_progress ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for users_profiles
CREATE POLICY "Users can view their own profile"
ON public.users_profiles 
FOR SELECT 
USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
ON public.users_profiles 
FOR UPDATE 
USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
ON public.users_profiles 
FOR INSERT 
WITH CHECK (auth.uid() = id);

-- Create RLS policies for mizaj_assessments
CREATE POLICY "Users can view their own mizaj assessments"
ON public.mizaj_assessments 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own mizaj assessments"
ON public.mizaj_assessments 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create RLS policies for discovery_prescriptions
CREATE POLICY "Users can view their own discovery prescriptions"
ON public.discovery_prescriptions 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own discovery prescriptions"
ON public.discovery_prescriptions 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own discovery prescriptions"
ON public.discovery_prescriptions 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create RLS policies for fertility_progress
CREATE POLICY "Users can view their own fertility progress"
ON public.fertility_progress 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own fertility progress"
ON public.fertility_progress 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own fertility progress"
ON public.fertility_progress 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create RLS policies for premium_progress
CREATE POLICY "Users can view their own premium progress"
ON public.premium_progress 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own premium progress"
ON public.premium_progress 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own premium progress"
ON public.premium_progress 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Admin policies for new tables
CREATE POLICY "Admin can view all user profiles"
ON public.users_profiles 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.admin_emails 
  WHERE admin_emails.email = auth.jwt() ->> 'email' 
  AND admin_emails.is_active = true
));

CREATE POLICY "Admin can view all mizaj assessments"
ON public.mizaj_assessments 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.admin_emails 
  WHERE admin_emails.email = auth.jwt() ->> 'email' 
  AND admin_emails.is_active = true
));

CREATE POLICY "Admin can view all discovery prescriptions"
ON public.discovery_prescriptions 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.admin_emails 
  WHERE admin_emails.email = auth.jwt() ->> 'email' 
  AND admin_emails.is_active = true
));

CREATE POLICY "Admin can view all fertility progress"
ON public.fertility_progress 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.admin_emails 
  WHERE admin_emails.email = auth.jwt() ->> 'email' 
  AND admin_emails.is_active = true
));

CREATE POLICY "Admin can view all premium progress"
ON public.premium_progress 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.admin_emails 
  WHERE admin_emails.email = auth.jwt() ->> 'email' 
  AND admin_emails.is_active = true
));

-- Create indexes for new tables
CREATE INDEX IF NOT EXISTS idx_users_profiles_email ON public.users_profiles(email);
CREATE INDEX IF NOT EXISTS idx_users_profiles_active_plan ON public.users_profiles(active_plan);
CREATE INDEX IF NOT EXISTS idx_mizaj_assessments_user_id ON public.mizaj_assessments(user_id);
CREATE INDEX IF NOT EXISTS idx_mizaj_assessments_submitted_at ON public.mizaj_assessments(submitted_at);
CREATE INDEX IF NOT EXISTS idx_discovery_prescriptions_user_id ON public.discovery_prescriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_discovery_prescriptions_ocr_status ON public.discovery_prescriptions(ocr_status);
CREATE INDEX IF NOT EXISTS idx_fertility_progress_user_id ON public.fertility_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_fertility_progress_date ON public.fertility_progress(date);
CREATE INDEX IF NOT EXISTS idx_premium_progress_user_id ON public.premium_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_premium_progress_date ON public.premium_progress(date);

-- Create triggers for updated_at
CREATE TRIGGER update_users_profiles_updated_at
BEFORE UPDATE ON public.users_profiles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_fertility_progress_updated_at
BEFORE UPDATE ON public.fertility_progress
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_premium_progress_updated_at
BEFORE UPDATE ON public.premium_progress
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin(user_email TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.admin_emails 
    WHERE admin_emails.email = user_email 
    AND admin_emails.is_active = true
  );
END;
$$;

-- Create function to log admin actions
CREATE OR REPLACE FUNCTION public.log_admin_action(
  action_name TEXT,
  action_details JSONB DEFAULT '{}'
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.audit_logs (actor_user_id, action, details)
  VALUES (
    auth.uid(),
    action_name,
    action_details
  );
END;
$$;
