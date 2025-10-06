import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { format, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';

interface ChartData {
  date: string;
  day: string;
  basal_body_temperature?: number;
  energy_level?: number;
  sleep_quality?: number;
  ovulation_prediction?: boolean;
}

export const SymptomChart: React.FC = () => {
  const { user } = useAuth();
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadMonthlyData();
    }
  }, [user]);

  const loadMonthlyData = async () => {
    if (!user) return;

    try {
      const currentDate = new Date();
      const monthStart = startOfMonth(currentDate);
      const monthEnd = endOfMonth(currentDate);

      const { data: symptomData } = await supabase
        .from('symptom_tracking')
        .select('*')
        .eq('user_id', user.id)
        .gte('tracking_date', format(monthStart, 'yyyy-MM-dd'))
        .lte('tracking_date', format(monthEnd, 'yyyy-MM-dd'))
        .order('tracking_date');

      // Create array of all days in the month
      const allDays = eachDayOfInterval({ start: monthStart, end: monthEnd });
      
      const chartData: ChartData[] = allDays.map(day => {
        const dayStr = format(day, 'yyyy-MM-dd');
        const symptom = symptomData?.find(s => s.tracking_date === dayStr);
        
        return {
          date: dayStr,
          day: format(day, 'd'),
          basal_body_temperature: symptom?.basal_body_temperature || undefined,
          energy_level: symptom?.energy_level || undefined,
          sleep_quality: symptom?.sleep_quality || undefined,
          ovulation_prediction: symptom?.ovulation_prediction || false
        };
      });

      setChartData(chartData);
    } catch (error) {
      console.error('Error loading monthly data:', error);
    } finally {
      setLoading(false);
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border rounded-lg shadow-lg">
          <p className="font-semibold">{`Day ${label}`}</p>
          {data.basal_body_temperature && (
            <p className="text-red-600">{`Temperature: ${data.basal_body_temperature}°F`}</p>
          )}
          {data.energy_level && (
            <p className="text-blue-600">{`Energy: ${data.energy_level}/5`}</p>
          )}
          {data.sleep_quality && (
            <p className="text-green-600">{`Sleep: ${data.sleep_quality}/5`}</p>
          )}
          {data.ovulation_prediction && (
            <p className="text-purple-600 font-semibold">Ovulation Predicted</p>
          )}
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return <div>Loading chart data...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Monthly Symptom Tracking</CardTitle>
        <p className="text-sm text-muted-foreground">
          Track your fertility indicators throughout the month
        </p>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="day" 
                tick={{ fontSize: 12 }}
                label={{ value: 'Day of Month', position: 'insideBottom', offset: -5 }}
              />
              <YAxis 
                yAxisId="left"
                domain={[96, 100]}
                tick={{ fontSize: 12 }}
                label={{ value: 'Temperature (°F)', angle: -90, position: 'insideLeft' }}
              />
              <YAxis 
                yAxisId="right" 
                orientation="right"
                domain={[1, 5]}
                tick={{ fontSize: 12 }}
                label={{ value: 'Rating (1-5)', angle: 90, position: 'insideRight' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="basal_body_temperature"
                stroke="#ef4444"
                strokeWidth={2}
                dot={{ r: 4 }}
                connectNulls={false}
                name="Basal Body Temperature"
              />
              
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="energy_level"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={{ r: 3 }}
                connectNulls={false}
                name="Energy Level"
              />
              
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="sleep_quality"
                stroke="#10b981"
                strokeWidth={2}
                dot={{ r: 3 }}
                connectNulls={false}
                name="Sleep Quality"
              />
              
              {/* Add ovulation prediction markers */}
              {chartData.map((data, index) => (
                data.ovulation_prediction && (
                  <Line
                    key={`ovulation-${index}`}
                    yAxisId="right"
                    type="monotone"
                    dataKey={() => 5}
                    stroke="#a855f7"
                    strokeWidth={0}
                    dot={{ r: 6, fill: '#a855f7' }}
                    connectNulls={false}
                    name="Ovulation Prediction"
                  />
                )
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
        
        <div className="mt-4 text-xs text-muted-foreground">
          <p>• Temperature readings help identify ovulation patterns</p>
          <p>• Energy and sleep quality can indicate hormonal changes</p>
          <p>• Purple dots indicate predicted ovulation days</p>
        </div>
      </CardContent>
    </Card>
  );
};