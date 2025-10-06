import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useCycleTracker } from '@/hooks/useCycleTracker';
import { Calendar, AlertCircle, CheckCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface SymptomData {
  ovulation_prediction: boolean;
  cervical_mucus: string;
  basal_body_temperature: string;
  ovulation_pain: boolean;
  breast_tenderness: boolean;
  mood_changes: string;
  energy_level: number;
  sleep_quality: number;
  notes: string;
}

export const SymptomTracker: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { currentPhase, isInFertileWindow, loading: cycleLoading } = useCycleTracker();
  
  const [symptoms, setSymptoms] = useState<SymptomData>({
    ovulation_prediction: false,
    cervical_mucus: '',
    basal_body_temperature: '',
    ovulation_pain: false,
    breast_tenderness: false,
    mood_changes: '',
    energy_level: 3,
    sleep_quality: 3,
    notes: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [hasTrackedToday, setHasTrackedToday] = useState(false);

  useEffect(() => {
    if (user && isInFertileWindow()) {
      checkTodaysEntry();
    }
  }, [user, isInFertileWindow()]);

  const checkTodaysEntry = async () => {
    if (!user) return;
    
    const today = new Date().toISOString().split('T')[0];
    
    const { data } = await supabase
      .from('symptom_tracking')
      .select('*')
      .eq('user_id', user.id)
      .eq('tracking_date', today)
      .maybeSingle();
    
    if (data) {
      setSymptoms({
        ovulation_prediction: data.ovulation_prediction,
        cervical_mucus: data.cervical_mucus || '',
        basal_body_temperature: data.basal_body_temperature?.toString() || '',
        ovulation_pain: data.ovulation_pain,
        breast_tenderness: data.breast_tenderness,
        mood_changes: data.mood_changes || '',
        energy_level: data.energy_level || 3,
        sleep_quality: data.sleep_quality || 3,
        notes: data.notes || ''
      });
      setHasTrackedToday(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !currentPhase) return;
    
    setLoading(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      
      const symptomData = {
        user_id: user.id,
        tracking_date: today,
        cycle_day: currentPhase.day,
        ovulation_prediction: symptoms.ovulation_prediction,
        cervical_mucus: symptoms.cervical_mucus || null,
        basal_body_temperature: symptoms.basal_body_temperature ? parseFloat(symptoms.basal_body_temperature) : null,
        ovulation_pain: symptoms.ovulation_pain,
        breast_tenderness: symptoms.breast_tenderness,
        mood_changes: symptoms.mood_changes || null,
        energy_level: symptoms.energy_level,
        sleep_quality: symptoms.sleep_quality,
        notes: symptoms.notes || null
      };

      const { error } = await supabase
        .from('symptom_tracking')
        .upsert(symptomData, { onConflict: 'user_id,tracking_date' });

      if (error) throw error;

      setHasTrackedToday(true);
      toast({
        title: "Symptoms Recorded",
        description: "Your fertility symptoms have been saved successfully.",
      });
    } catch (error) {
      console.error('Error saving symptoms:', error);
      toast({
        title: "Error",
        description: "Failed to save symptoms. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (cycleLoading) {
    return <div>Loading cycle information...</div>;
  }

  if (!isInFertileWindow()) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Symptom Tracking
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Symptom tracking is only available during your fertile window. 
              {currentPhase && (
                <>
                  {' '}You are currently in the <strong>{currentPhase.phase}</strong> phase 
                  (day {currentPhase.day} of your cycle).
                </>
              )}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Daily Symptom Tracking
        </CardTitle>
        {currentPhase && (
          <p className="text-sm text-muted-foreground">
            Fertile Window - Day {currentPhase.day} of your cycle
          </p>
        )}
      </CardHeader>
      <CardContent>
        {hasTrackedToday && (
          <Alert className="mb-4">
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              You've already tracked symptoms for today. You can update your entries below.
            </AlertDescription>
          </Alert>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cervical-mucus">Cervical Mucus</Label>
              <Select 
                value={symptoms.cervical_mucus} 
                onValueChange={(value) => setSymptoms({...symptoms, cervical_mucus: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dry">Dry/None</SelectItem>
                  <SelectItem value="sticky">Sticky</SelectItem>
                  <SelectItem value="creamy">Creamy</SelectItem>
                  <SelectItem value="watery">Watery</SelectItem>
                  <SelectItem value="egg-white">Egg White (Fertile)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="temperature">Basal Body Temperature (°F)</Label>
              <Input
                id="temperature"
                type="number"
                step="0.1"
                min="95"
                max="102"
                value={symptoms.basal_body_temperature}
                onChange={(e) => setSymptoms({...symptoms, basal_body_temperature: e.target.value})}
                placeholder="98.6"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="ovulation-prediction"
                checked={symptoms.ovulation_prediction}
                onCheckedChange={(checked) => 
                  setSymptoms({...symptoms, ovulation_prediction: checked as boolean})
                }
              />
              <Label htmlFor="ovulation-prediction">Predicting ovulation today</Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="ovulation-pain"
                checked={symptoms.ovulation_pain}
                onCheckedChange={(checked) => 
                  setSymptoms({...symptoms, ovulation_pain: checked as boolean})
                }
              />
              <Label htmlFor="ovulation-pain">Ovulation pain (mittelschmerz)</Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="breast-tenderness"
                checked={symptoms.breast_tenderness}
                onCheckedChange={(checked) => 
                  setSymptoms({...symptoms, breast_tenderness: checked as boolean})
                }
              />
              <Label htmlFor="breast-tenderness">Breast tenderness</Label>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Energy Level: {symptoms.energy_level}/5</Label>
              <Slider
                value={[symptoms.energy_level]}
                onValueChange={(value) => setSymptoms({...symptoms, energy_level: value[0]})}
                min={1}
                max={5}
                step={1}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <Label>Sleep Quality: {symptoms.sleep_quality}/5</Label>
              <Slider
                value={[symptoms.sleep_quality]}
                onValueChange={(value) => setSymptoms({...symptoms, sleep_quality: value[0]})}
                min={1}
                max={5}
                step={1}
                className="w-full"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="mood-changes">Mood Changes</Label>
            <Select 
              value={symptoms.mood_changes} 
              onValueChange={(value) => setSymptoms({...symptoms, mood_changes: value})}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select mood" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="stable">Stable</SelectItem>
                <SelectItem value="happy">Happy/Energetic</SelectItem>
                <SelectItem value="irritable">Irritable</SelectItem>
                <SelectItem value="anxious">Anxious</SelectItem>
                <SelectItem value="sad">Sad/Low</SelectItem>
                <SelectItem value="emotional">Emotional/Sensitive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes</Label>
            <Textarea
              id="notes"
              value={symptoms.notes}
              onChange={(e) => setSymptoms({...symptoms, notes: e.target.value})}
              placeholder="Any additional symptoms or observations..."
              rows={3}
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Saving...' : hasTrackedToday ? 'Update Today\'s Symptoms' : 'Save Today\'s Symptoms'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};