-- Unaniverse CRM Upgrade Migration
-- This migration creates the exact schema as specified in the requirements

-- 1️⃣ users_profiles table (enhanced profiles)
CREATE TABLE IF NOT EXISTS public.users_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  dob DATE,
  gender TEXT CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say')),
  active_plan TEXT CHECK (active_plan IN ('mizaj', 'discovery', 'fertility', 'premium')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2️⃣ mizaj_assessments table
CREATE TABLE IF NOT EXISTS public.mizaj_assessments (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  answers JSONB NOT NULL,
  result TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3️⃣ discovery_prescriptions table
CREATE TABLE IF NOT EXISTS public.discovery_prescriptions (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  file_path TEXT NOT NULL,
  ocr_text TEXT,
  ocr_status TEXT DEFAULT 'pending' CHECK (ocr_status IN ('pending', 'processing', 'done', 'error')),
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4️⃣ fertility_progress table
CREATE TABLE IF NOT EXISTS public.fertility_progress (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  diet_update TEXT,
  exercise_update TEXT,
  weight DECIMAL(5,2),
  notes TEXT,
  admin_feedback TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, date)
);

-- 5️⃣ premium_progress table
CREATE TABLE IF NOT EXISTS public.premium_progress (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  diet_update TEXT,
  exercise_update TEXT,
  medical_report_path TEXT,
  ocr_text TEXT,
  ocr_status TEXT DEFAULT 'pending' CHECK (ocr_status IN ('pending', 'processing', 'done', 'error')),
  weight DECIMAL(5,2),
  notes TEXT,
  admin_feedback TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, date)
);

-- 6️⃣ admin_emails table
CREATE TABLE IF NOT EXISTS public.admin_emails (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.users_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mizaj_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discovery_prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fertility_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.premium_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_emails ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users_profiles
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

-- RLS Policies for mizaj_assessments
CREATE POLICY "Users can view their own mizaj assessments"
ON public.mizaj_assessments 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own mizaj assessments"
ON public.mizaj_assessments 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own mizaj assessments"
ON public.mizaj_assessments 
FOR UPDATE 
USING (auth.uid() = user_id);

-- RLS Policies for discovery_prescriptions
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

-- RLS Policies for fertility_progress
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

-- RLS Policies for premium_progress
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

-- Admin policies (only for admin emails)
CREATE POLICY "Admin can view all users_profiles"
ON public.users_profiles 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.admin_emails 
  WHERE admin_emails.email = auth.jwt() ->> 'email' 
  AND admin_emails.is_active = true
));

CREATE POLICY "Admin can view all mizaj_assessments"
ON public.mizaj_assessments 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.admin_emails 
  WHERE admin_emails.email = auth.jwt() ->> 'email' 
  AND admin_emails.is_active = true
));

CREATE POLICY "Admin can view all discovery_prescriptions"
ON public.discovery_prescriptions 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.admin_emails 
  WHERE admin_emails.email = auth.jwt() ->> 'email' 
  AND admin_emails.is_active = true
));

CREATE POLICY "Admin can view all fertility_progress"
ON public.fertility_progress 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.admin_emails 
  WHERE admin_emails.email = auth.jwt() ->> 'email' 
  AND admin_emails.is_active = true
));

CREATE POLICY "Admin can update fertility_progress admin_feedback"
ON public.fertility_progress 
FOR UPDATE 
USING (EXISTS (
  SELECT 1 FROM public.admin_emails 
  WHERE admin_emails.email = auth.jwt() ->> 'email' 
  AND admin_emails.is_active = true
));

CREATE POLICY "Admin can view all premium_progress"
ON public.premium_progress 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.admin_emails 
  WHERE admin_emails.email = auth.jwt() ->> 'email' 
  AND admin_emails.is_active = true
));

CREATE POLICY "Admin can update premium_progress admin_feedback"
ON public.premium_progress 
FOR UPDATE 
USING (EXISTS (
  SELECT 1 FROM public.admin_emails 
  WHERE admin_emails.email = auth.jwt() ->> 'email' 
  AND admin_emails.is_active = true
));

CREATE POLICY "Admin can manage admin_emails"
ON public.admin_emails 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM public.admin_emails 
  WHERE admin_emails.email = auth.jwt() ->> 'email' 
  AND admin_emails.is_active = true
));

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_profiles_email ON public.users_profiles(email);
CREATE INDEX IF NOT EXISTS idx_users_profiles_active_plan ON public.users_profiles(active_plan);
CREATE INDEX IF NOT EXISTS idx_mizaj_assessments_user_id ON public.mizaj_assessments(user_id);
CREATE INDEX IF NOT EXISTS idx_discovery_prescriptions_user_id ON public.discovery_prescriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_discovery_prescriptions_ocr_status ON public.discovery_prescriptions(ocr_status);
CREATE INDEX IF NOT EXISTS idx_fertility_progress_user_id ON public.fertility_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_fertility_progress_date ON public.fertility_progress(date);
CREATE INDEX IF NOT EXISTS idx_premium_progress_user_id ON public.premium_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_premium_progress_date ON public.premium_progress(date);
CREATE INDEX IF NOT EXISTS idx_premium_progress_ocr_status ON public.premium_progress(ocr_status);
CREATE INDEX IF NOT EXISTS idx_admin_emails_email ON public.admin_emails(email);
CREATE INDEX IF NOT EXISTS idx_admin_emails_active ON public.admin_emails(is_active);

-- Insert default admin emails
INSERT INTO public.admin_emails (email) VALUES
('admin@unaniverse.com'),
('support@unaniverse.com'),
('asadmohammed181105@gmail.com')
ON CONFLICT (email) DO NOTHING;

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

-- Create function to get user's active plan
CREATE OR REPLACE FUNCTION public.get_user_active_plan(user_id UUID)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  active_plan TEXT;
BEGIN
  SELECT up.active_plan INTO active_plan
  FROM public.users_profiles up
  WHERE up.id = user_id;
  
  RETURN COALESCE(active_plan, 'mizaj');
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

-- Create audit_logs table for admin actions
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id SERIAL PRIMARY KEY,
  actor_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  details JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin can view audit logs"
ON public.audit_logs 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.admin_emails 
  WHERE admin_emails.email = auth.jwt() ->> 'email' 
  AND admin_emails.is_active = true
));

CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON public.audit_logs(actor_user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at);
