-- Create ovulation tracking table
CREATE TABLE public.ovulation_tracking (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  last_period_date DATE NOT NULL,
  period_length INTEGER NOT NULL CHECK (period_length >= 1 AND period_length <= 10),
  cycle_length INTEGER NOT NULL CHECK (cycle_length >= 21 AND cycle_length <= 45),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.ovulation_tracking ENABLE ROW LEVEL SECURITY;

-- Create policies for user access
CREATE POLICY "Users can view their own ovulation tracking" 
ON public.ovulation_tracking 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own ovulation tracking" 
ON public.ovulation_tracking 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own ovulation tracking" 
ON public.ovulation_tracking 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_ovulation_tracking_updated_at
BEFORE UPDATE ON public.ovulation_tracking
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();