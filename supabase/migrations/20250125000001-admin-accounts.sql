-- Create Admin Accounts Migration
-- This migration creates admin accounts directly in Supabase Auth

-- Note: Supabase Auth doesn't allow direct password insertion for security reasons
-- Instead, we'll create a function that can be called to create admin accounts

-- Create function to create admin account (requires manual execution)
CREATE OR REPLACE FUNCTION public.create_admin_account(
  admin_email TEXT,
  admin_password TEXT DEFAULT '123456789',
  admin_name TEXT DEFAULT 'Admin User'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result JSONB;
BEGIN
  -- This function is a placeholder - actual account creation must be done via Supabase Auth API
  -- The password '123456789' should be used when creating accounts via the frontend
  
  result := jsonb_build_object(
    'message', 'Admin account creation requires frontend API call',
    'email', admin_email,
    'password', admin_password,
    'name', admin_name,
    'instructions', 'Use Supabase Auth signUp API with these credentials'
  );
  
  RETURN result;
END;
$$;

-- Create function to verify admin account exists
CREATE OR REPLACE FUNCTION public.verify_admin_account(admin_email TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Check if email exists in admin_emails table
  RETURN EXISTS (
    SELECT 1 FROM public.admin_emails 
    WHERE admin_emails.email = admin_email 
    AND admin_emails.is_active = true
  );
END;
$$;

-- Insert admin emails into admin_emails table
INSERT INTO public.admin_emails (email, added_by, is_active) VALUES
('asadmohammed181105@gmail.com', 'system', true),
('admin@unaniverse.com', 'system', true),
('support@unaniverse.com', 'system', true)
ON CONFLICT (email) DO UPDATE SET 
  is_active = true,
  added_at = now();

-- Create a view for admin account status
CREATE OR REPLACE VIEW public.admin_account_status AS
SELECT 
  ae.email,
  ae.is_active,
  ae.added_at,
  CASE 
    WHEN au.id IS NOT NULL THEN 'Account Exists'
    ELSE 'Account Missing'
  END as account_status,
  au.created_at as account_created_at
FROM public.admin_emails ae
LEFT JOIN auth.users au ON au.email = ae.email
WHERE ae.is_active = true;

-- Grant access to admin account status view
GRANT SELECT ON public.admin_account_status TO authenticated;
GRANT SELECT ON public.admin_account_status TO anon;
