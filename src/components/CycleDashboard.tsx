import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useCycleTracker } from '@/hooks/useCycleTracker';
import { Calendar, Heart, Brain, Activity } from 'lucide-react';

export const CycleDashboard: React.FC = () => {
  const { currentPhase, mizajResult, getCycleBasedRecommendations, loading } = useCycleTracker();

  if (loading) {
    return <div>Loading your cycle information...</div>;
  }

  if (!currentPhase) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">
            Complete your ovulation tracking setup to see your personalized cycle dashboard.
          </p>
        </CardContent>
      </Card>
    );
  }

  const getPhaseColor = (phase: string) => {
    const colors = {
      menstrual: 'bg-red-100 text-red-800',
      follicular: 'bg-green-100 text-green-800', 
      fertile: 'bg-purple-100 text-purple-800',
      ovulation: 'bg-pink-100 text-pink-800',
      luteal: 'bg-yellow-100 text-yellow-800'
    };
    return colors[phase as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getPhaseDescription = (phase: string) => {
    const descriptions = {
      menstrual: 'Your body is shedding the uterine lining. Rest and gentle care are important.',
      follicular: 'Your body is preparing for ovulation. Energy levels typically increase.',
      fertile: 'This is your fertile window! Optimal time for conception attempts.',
      ovulation: 'Ovulation is occurring! Peak fertility window.',
      luteal: 'Post-ovulation phase. Your body may be preparing for pregnancy or next cycle.'
    };
    return descriptions[phase as keyof typeof descriptions] || '';
  };

  const recommendations = getCycleBasedRecommendations();

  return (
    <div className="space-y-6">
      {/* Current Phase Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Your Current Cycle Phase
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div>
              <Badge className={`text-lg px-4 py-2 ${getPhaseColor(currentPhase.phase)}`}>
                {currentPhase.phase.charAt(0).toUpperCase() + currentPhase.phase.slice(1)} Phase
              </Badge>
              <p className="text-sm text-muted-foreground mt-2">
                Day {currentPhase.day} of your cycle
              </p>
            </div>
            {currentPhase.daysUntilNext && (
              <div className="text-right">
                <p className="text-2xl font-bold text-primary">{currentPhase.daysUntilNext}</p>
                <p className="text-sm text-muted-foreground">days until next phase</p>
              </div>
            )}
          </div>
          
          <p className="text-sm leading-relaxed">
            {getPhaseDescription(currentPhase.phase)}
          </p>
          
          {currentPhase.isOptimalForConception && (
            <div className="mt-4 p-3 bg-pink-50 border border-pink-200 rounded-lg">
              <div className="flex items-center gap-2">
                <Heart className="h-4 w-4 text-pink-600" />
                <span className="font-semibold text-pink-800">Optimal Conception Window</span>
              </div>
              <p className="text-sm text-pink-700 mt-1">
                This is the best time for conception attempts if you're trying to get pregnant.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Mizaj-Based Care Recommendations */}
      {mizajResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              Personalized Care Recommendations
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Based on your Mizaj assessment: <Badge variant="outline">{mizajResult.type} risk</Badge>
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recommendations.slice(0, 6).map((rec, index) => (
                <div key={index} className="flex items-start gap-3">
                  <Activity className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <p className="text-sm leading-relaxed">{rec}</p>
                </div>
              ))}
            </div>
            
            {recommendations.length > 6 && (
              <details className="mt-4">
                <summary className="cursor-pointer text-sm font-medium text-primary hover:underline">
                  View {recommendations.length - 6} more recommendations
                </summary>
                <div className="mt-3 space-y-3">
                  {recommendations.slice(6).map((rec, index) => (
                    <div key={index + 6} className="flex items-start gap-3">
                      <Activity className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm leading-relaxed">{rec}</p>
                    </div>
                  ))}
                </div>
              </details>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};