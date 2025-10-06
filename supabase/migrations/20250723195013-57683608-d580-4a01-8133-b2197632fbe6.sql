-- Create symptom tracking table
CREATE TABLE public.symptom_tracking (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  tracking_date DATE NOT NULL,
  cycle_day INTEGER,
  ovulation_prediction BOOLEAN DEFAULT false,
  cervical_mucus TEXT,
  basal_body_temperature DECIMAL(4,2),
  ovulation_pain BOOLEAN DEFAULT false,
  breast_tenderness BOOLEAN DEFAULT false,
  mood_changes TEXT,
  energy_level INTEGER CHECK (energy_level >= 1 AND energy_level <= 5),
  sleep_quality INTEGER CHECK (sleep_quality >= 1 AND sleep_quality <= 5),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, tracking_date)
);

-- Enable Row Level Security
ALTER TABLE public.symptom_tracking ENABLE ROW LEVEL SECURITY;

-- Create policies for user access
CREATE POLICY "Users can view their own symptom tracking" 
ON public.symptom_tracking 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own symptom tracking" 
ON public.symptom_tracking 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own symptom tracking" 
ON public.symptom_tracking 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_symptom_tracking_updated_at
BEFORE UPDATE ON public.symptom_tracking
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add index for better performance
CREATE INDEX idx_symptom_tracking_user_date ON public.symptom_tracking(user_id, tracking_date);
CREATE INDEX idx_symptom_tracking_cycle_day ON public.symptom_tracking(user_id, cycle_day);