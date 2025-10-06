
import { useState, useEffect } from "react";
import { CalendarHeart, Baby } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import OvulationPhasesCircle from "@/components/OvulationPhasesCircle";
import { CycleDashboard } from "@/components/CycleDashboard";
import { SymptomTracker } from "@/components/SymptomTracker";
import { SymptomChart } from "@/components/SymptomChart";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

function calculatePhases(startDate?: Date, periodLength?: number, cycleLength?: number) {
  if (!startDate || !periodLength || !cycleLength) return undefined;

  const periodEnd = new Date(startDate);
  periodEnd.setDate(startDate.getDate() + (periodLength - 1));
  const fertileStart = new Date(startDate);
  fertileStart.setDate(startDate.getDate() + Math.max(10, periodLength));
  const fertileEnd = new Date(startDate);
  fertileEnd.setDate(startDate.getDate() + Math.min(cycleLength - 10, 16));
  const ovulationDay = new Date(startDate);
  ovulationDay.setDate(startDate.getDate() + cycleLength - 14);
  const follicularEnd = new Date(fertileStart);
  follicularEnd.setDate(fertileStart.getDate() - 1);
  const lutealStart = new Date(fertileEnd);
  lutealStart.setDate(fertileEnd.getDate() + 1);
  const nextPeriod = new Date(startDate);
  nextPeriod.setDate(startDate.getDate() + cycleLength);

  return {
    menstrual: { start: startDate, end: periodEnd },
    follicular: { start: new Date(periodEnd.getTime() + 24 * 60 * 60 * 1000), end: follicularEnd },
    fertile: { start: fertileStart, end: fertileEnd },
    ovulation: ovulationDay,
    luteal: { start: lutealStart, end: nextPeriod },
    nextPeriod,
  };
}

export const OvulationTab = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [ovStartDate, setOvStartDate] = useState<Date | undefined>();
  const [ovPeriodLength, setOvPeriodLength] = useState(5);
  const [ovCycleLength, setOvCycleLength] = useState(28);
  const [loading, setLoading] = useState(false);
  const [hasData, setHasData] = useState(false);

  useEffect(() => {
    if (user) {
      loadExistingData();
    }
  }, [user]);

  const loadExistingData = async () => {
    if (!user) return;
    
    const { data } = await supabase
      .from('ovulation_tracking')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (data) {
      setOvStartDate(new Date(data.last_period_date));
      setOvPeriodLength(data.period_length);
      setOvCycleLength(data.cycle_length);
      setHasData(true);
    }
  };

  const saveOvulationData = async () => {
    if (!user || !ovStartDate) return;
    
    setLoading(true);
    try {
      const { error } = await supabase
        .from('ovulation_tracking')
        .upsert({
          user_id: user.id,
          last_period_date: format(ovStartDate, 'yyyy-MM-dd'),
          period_length: ovPeriodLength,
          cycle_length: ovCycleLength
        }, { onConflict: 'user_id' });

      if (error) throw error;

      setHasData(true);
      toast({
        title: "Ovulation Data Saved",
        description: "Your cycle information has been saved successfully.",
      });
    } catch (error) {
      console.error('Error saving ovulation data:', error);
      toast({
        title: "Error",
        description: "Failed to save ovulation data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const ovPhases = calculatePhases(ovStartDate, ovPeriodLength, ovCycleLength);

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-start gap-8 lg:gap-16">
        <div className="flex-1 flex flex-col items-center lg:items-start text-center lg:text-left">
          <div className="mb-4 flex items-center gap-2">
            <CalendarHeart className="h-8 w-8 text-green-700" />
            <h3 className="text-2xl md:text-3xl font-bold text-green-900">
              AI Ovulation Tracker
            </h3>
          </div>
          <ul className="mb-6 text-green-800 space-y-2">
            <li className="flex items-center gap-2">
              <Baby className="h-4 w-4 text-green-500" />
              <span>
                Enter your last period start, typical period length, and overall cycle length for a customized, AI-enhanced fertility window.
              </span>
            </li>
            <li className="flex items-center gap-2">
              <Baby className="h-4 w-4 text-green-500" />
              <span>
                The diagram will show each phase and ovulation day in color.
              </span>
            </li>
          </ul>
          <form className="w-full max-w-sm space-y-3">
            <div>
              <label className="block font-medium text-sm mb-1">Last Period Start Date</label>
              <Calendar
                mode="single"
                selected={ovStartDate}
                onSelect={setOvStartDate}
                fromYear={new Date().getFullYear() - 1}
                toYear={new Date().getFullYear() + 1}
                className="w-full rounded pointer-events-auto bg-white"
              />
            </div>
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block font-medium text-sm mb-1">Period Length</label>
                <input
                  className="w-full rounded border px-2 py-1 text-sm"
                  type="number"
                  min={2}
                  max={10}
                  value={ovPeriodLength}
                  onChange={e => setOvPeriodLength(Number(e.target.value))}
                />
                <span className="block text-xs text-gray-500">days</span>
              </div>
              <div className="flex-1">
                <label className="block font-medium text-sm mb-1">Cycle Length</label>
                <input
                  className="w-full rounded border px-2 py-1 text-sm"
                  type="number"
                  min={20}
                  max={40}
                  value={ovCycleLength}
                  onChange={e => setOvCycleLength(Number(e.target.value))}
                />
                <span className="block text-xs text-gray-500">days</span>
              </div>
            </div>

            {user && (
              <Button 
                onClick={saveOvulationData} 
                disabled={!ovStartDate || loading}
                className="w-full mt-4"
                type="button"
              >
                {loading ? 'Saving...' : hasData ? 'Update Cycle Data' : 'Save Cycle Data'}
              </Button>
            )}
          </form>
        </div>
        
        {/* Cycle Visualization Section */}
        <div className="flex-1 flex flex-col items-center">
          {ovStartDate && ovPhases && (
            <div className="w-full max-w-lg">
              <h3 className="text-xl font-bold text-center mb-6 text-gray-800">
                Your Cycle Phases
              </h3>
              <OvulationPhasesCircle phases={ovPhases} />
            </div>
          )}
        </div>
      </div>

      {/* Enhanced Features - Only show if user has saved data */}
      {hasData && (
        <div className="space-y-8">
          <CycleDashboard />
          <SymptomTracker />
          <SymptomChart />
        </div>
      )}
    </div>
  );
};
