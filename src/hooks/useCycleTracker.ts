import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface CyclePhase {
  phase: 'menstrual' | 'follicular' | 'fertile' | 'ovulation' | 'luteal';
  day: number;
  daysUntilNext?: number;
  isOptimalForConception?: boolean;
}

export interface OvulationData {
  lastPeriodDate: string;
  periodLength: number;
  cycleLength: number;
}

export interface MizajResult {
  type: 'low' | 'moderate' | 'high' | 'very-high';
  recommendations: string[];
}

export const useCycleTracker = () => {
  const [currentPhase, setCurrentPhase] = useState<CyclePhase | null>(null);
  const [ovulationData, setOvulationData] = useState<OvulationData | null>(null);
  const [mizajResult, setMizajResult] = useState<MizajResult | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const calculateCyclePhase = (lastPeriodDate: string, periodLength: number, cycleLength: number): CyclePhase => {
    const startDate = new Date(lastPeriodDate);
    const today = new Date();
    const daysSinceStart = Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    
    // Normalize to current cycle day
    const currentCycleDay = (daysSinceStart % cycleLength) + 1;
    
    // Define phase boundaries
    const menstrualEnd = periodLength;
    const ovulationDay = cycleLength - 14; // Luteal phase is typically 14 days
    const fertileStart = ovulationDay - 5; // Fertile window starts 5 days before ovulation
    const fertileEnd = ovulationDay + 1;
    
    let phase: CyclePhase['phase'];
    let isOptimalForConception = false;
    
    if (currentCycleDay <= menstrualEnd) {
      phase = 'menstrual';
    } else if (currentCycleDay < fertileStart) {
      phase = 'follicular';
    } else if (currentCycleDay >= fertileStart && currentCycleDay <= fertileEnd) {
      phase = 'fertile';
      isOptimalForConception = true;
      if (currentCycleDay === ovulationDay) {
        phase = 'ovulation';
      }
    } else {
      phase = 'luteal';
    }
    
    // Calculate days until next phase
    let daysUntilNext: number;
    if (phase === 'menstrual') {
      daysUntilNext = menstrualEnd - currentCycleDay + 1;
    } else if (phase === 'follicular') {
      daysUntilNext = fertileStart - currentCycleDay;
    } else if (phase === 'fertile' || phase === 'ovulation') {
      daysUntilNext = fertileEnd - currentCycleDay + 1;
    } else {
      daysUntilNext = cycleLength - currentCycleDay + 1;
    }
    
    return {
      phase,
      day: currentCycleDay,
      daysUntilNext,
      isOptimalForConception
    };
  };

  const loadUserData = async () => {
    if (!user) return;
    
    try {
      // Load ovulation tracking data
      const { data: ovulationTrackingData } = await supabase
        .from('ovulation_tracking')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      // Load mizaj assessment data
      const { data: mizajData } = await supabase
        .from('mizaj_assessments')
        .select('mizaj_result, recommendations')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (ovulationTrackingData) {
        const ovData = {
          lastPeriodDate: ovulationTrackingData.last_period_date,
          periodLength: ovulationTrackingData.period_length,
          cycleLength: ovulationTrackingData.cycle_length
        };
        
        setOvulationData(ovData);
        
        const phase = calculateCyclePhase(
          ovData.lastPeriodDate,
          ovData.periodLength,
          ovData.cycleLength
        );
        setCurrentPhase(phase);
      }

      if (mizajData) {
        setMizajResult({
          type: mizajData.mizaj_result as MizajResult['type'],
          recommendations: mizajData.recommendations ? mizajData.recommendations.split('; ') : []
        });
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCycleBasedRecommendations = (): string[] => {
    if (!currentPhase || !mizajResult) return [];
    
    const baseRecommendations = mizajResult.recommendations;
    const phaseSpecificRecs: Record<string, string[]> = {
      menstrual: [
        'Rest and gentle movement',
        'Iron-rich foods to replenish nutrients',
        'Stay hydrated and avoid cold foods',
        'Use heat therapy for cramps'
      ],
      follicular: [
        'Increase protein intake for egg development',
        'Focus on folate-rich foods',
        'Moderate exercise to boost energy',
        'Support liver detoxification'
      ],
      fertile: [
        'Track ovulation signs closely',
        'Maintain optimal timing for conception',
        'Stay well-hydrated',
        'Reduce stress for hormonal balance'
      ],
      ovulation: [
        'Optimal conception window - track carefully',
        'Maintain healthy lifestyle habits',
        'Monitor cervical mucus and temperature',
        'Stay relaxed and positive'
      ],
      luteal: [
        'Support progesterone production',
        'Focus on magnesium-rich foods',
        'Gentle exercise to support mood',
        'Prepare for next cycle or potential pregnancy'
      ]
    };
    
    return [...baseRecommendations, ...phaseSpecificRecs[currentPhase.phase]];
  };

  const isInFertileWindow = (): boolean => {
    return currentPhase?.phase === 'fertile' || currentPhase?.phase === 'ovulation';
  };

  useEffect(() => {
    loadUserData();
  }, [user]);

  return {
    currentPhase,
    ovulationData,
    mizajResult,
    loading,
    getCycleBasedRecommendations,
    isInFertileWindow,
    refreshData: loadUserData
  };
};