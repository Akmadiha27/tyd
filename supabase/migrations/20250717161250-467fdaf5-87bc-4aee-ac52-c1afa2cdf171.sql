-- Create consultations table
CREATE TABLE public.consultations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  cal_event_id TEXT,
  appointment_date TIMESTAMPTZ,
  appointment_status TEXT DEFAULT 'scheduled',
  payment_status TEXT DEFAULT 'pending',
  payment_id TEXT,
  amount INTEGER,
  currency TEXT DEFAULT 'INR',
  treatment_plan TEXT,
  features_unlocked JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create mizaj_assessments table
CREATE TABLE public.mizaj_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  consultation_id UUID REFERENCES public.consultations(id) ON DELETE SET NULL,
  assessment_data JSONB NOT NULL,
  mizaj_result TEXT,
  recommendations TEXT,
  is_post_consultation BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.consultations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mizaj_assessments ENABLE ROW LEVEL SECURITY;

-- Create policies for consultations
CREATE POLICY "Users can view their own consultations"
ON public.consultations 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own consultations"
ON public.consultations 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own consultations"
ON public.consultations 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create policies for mizaj assessments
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

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_consultations_updated_at
BEFORE UPDATE ON public.consultations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_mizaj_assessments_updated_at
BEFORE UPDATE ON public.mizaj_assessments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();