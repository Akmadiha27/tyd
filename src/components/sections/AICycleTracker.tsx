
import { useState } from "react";
import { HeartPulse, ThermometerSun, ThermometerSnowflake, LeafyGreen, Timer, Activity } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import dietIcon from "@/assets/diet-icon.jpg";
import exerciseIcon from "@/assets/exercise-icon.jpg";
import stressIcon from "@/assets/stress-icon.jpg";

const temperaments = [
  { key: "DAMAVI", label: "Damavi (Sanguine)", color: "text-red-700" },
  { key: "BALGAMI", label: "Balghami (Phlegmatic)", color: "text-blue-700" },
  { key: "SAFRAVI", label: "Safravi (Choleric)", color: "text-yellow-700" },
  { key: "SAWDAVI", label: "Saudawi (Melancholic)", color: "text-purple-700" },
];

const phases = [
  {
    key: "menstrual",
    label: "Menstrual (Bleeding)",
    icon: <ThermometerSnowflake className="h-6 w-6 text-blue-500" />,
    recommendations: {
      DAMAVI: {
        diet: ["Iron-rich red meat, warm spiced teas, cooked vegetables", "Avoid cold foods, increase warming spices like ginger"],
        exercise: ["Gentle walking, light stretching", "Avoid intense workouts during heavy flow"],
        stress: ["Social support, warm baths", "Light entertainment, avoid isolation"]
      },
      BALGAMI: {
        diet: ["Warm soups, herbal teas, easily digestible foods", "Avoid dairy and cold foods"],
        exercise: ["Very light yoga, gentle movement", "Rest as needed, don't push intensity"],
        stress: ["Meditation, warm environments", "Gentle self-care routines"]
      },
      SAFRAVI: {
        diet: ["Cooling foods like cucumber, leafy greens", "Avoid spicy foods, reduce heat-inducing items"],
        exercise: ["Moderate yoga, swimming if available", "Channel energy into gentle activities"],
        stress: ["Cooling breathwork, nature walks", "Avoid anger triggers, practice patience"]
      },
      SAWDAVI: {
        diet: ["Nourishing broths, warming foods", "Avoid cold and raw foods completely"],
        exercise: ["Gentle stretching, restorative poses", "Focus on movement that brings joy"],
        stress: ["Creative activities, journaling", "Gentle music, avoid melancholy triggers"]
      }
    }
  },
  {
    key: "follicular",
    label: "Follicular (Post-period)",
    icon: <ThermometerSun className="h-6 w-6 text-yellow-500" />,
    recommendations: {
      DAMAVI: {
        diet: ["Fresh fruits, lean proteins, balanced meals", "Social dining, variety in foods"],
        exercise: ["Group fitness, dancing, social sports", "Build intensity gradually"],
        stress: ["Social activities, creative pursuits", "Plan exciting goals and projects"]
      },
      BALGAMI: {
        diet: ["Light meals, fresh vegetables, herbal teas", "Avoid heavy or rich foods"],
        exercise: ["Walking, light cardio, swimming", "Consistent gentle routine"],
        stress: ["Peaceful activities, nature time", "Gradual increase in social interaction"]
      },
      SAFRAVI: {
        diet: ["Cooling fruits, salads, moderate proteins", "Avoid excessive heating foods"],
        exercise: ["Moderate intensity training, yoga", "Channel rising energy productively"],
        stress: ["Goal setting, competitive activities", "Focus energy on productive tasks"]
      },
      SAWDAVI: {
        diet: ["Warming foods, cooked vegetables", "Gradual introduction of variety"],
        exercise: ["Gentle increase in activity", "Solo activities that build confidence"],
        stress: ["Artistic pursuits, reading", "Build on small achievements"]
      }
    }
  },
  {
    key: "ovulation",
    label: "Ovulation",
    icon: <HeartPulse className="h-6 w-6 text-pink-600" />,
    recommendations: {
      DAMAVI: {
        diet: ["Anti-inflammatory foods, nuts, fatty fish", "Social meals, vibrant variety"],
        exercise: ["HIIT, group classes, team sports", "Peak energy activities"],
        stress: ["Social events, networking", "Channel high energy into relationships"]
      },
      BALGAMI: {
        diet: ["Light, fresh foods, minimal processing", "Hydrating foods, avoid heaviness"],
        exercise: ["Moderate cardio, gentle strength training", "Consistent but not overwhelming"],
        stress: ["Peaceful social interaction", "Balance activity with rest"]
      },
      SAFRAVI: {
        diet: ["Cooling foods, plenty of water", "Anti-inflammatory choices"],
        exercise: ["High intensity but cooling activities", "Swimming, early morning workouts"],
        stress: ["Leadership activities, problem-solving", "Channel intensity productively"]
      },
      SAWDAVI: {
        diet: ["Nourishing, grounding foods", "Warm, comforting choices"],
        exercise: ["Solo strength training, purposeful movement", "Activities that build confidence"],
        stress: ["Creative projects, meaningful work", "Deep, purposeful activities"]
      }
    }
  },
  {
    key: "luteal",
    label: "Luteal (Pre-period)",
    icon: <Timer className="h-6 w-6 text-purple-700" />,
    recommendations: {
      DAMAVI: {
        diet: ["Complex carbs, magnesium-rich foods", "Comfort foods in moderation"],
        exercise: ["Pilates, barre, social low-intensity classes", "Maintain social connection"],
        stress: ["Social support, group activities", "Gentle entertainment, avoid isolation"]
      },
      BALGAMI: {
        diet: ["Warm, easily digestible foods", "Avoid excess salt and cold foods"],
        exercise: ["Gentle yoga, walking", "Restorative movement"],
        stress: ["Meditation, warm baths", "Simple, nurturing routines"]
      },
      SAFRAVI: {
        diet: ["Cooling, calming foods", "Avoid spicy and heating foods"],
        exercise: ["Restorative yoga, swimming", "Cooling, calming activities"],
        stress: ["Cooling breathwork, peaceful environments", "Anger management techniques"]
      },
      SAWDAVI: {
        diet: ["Warming, nourishing foods", "Comfort foods that bring joy"],
        exercise: ["Gentle, mood-lifting movement", "Activities that bring happiness"],
        stress: ["Creative expression, gentle self-care", "Avoid negative triggers"]
      }
    }
  }
];

const AICycleTracker = () => {
  const [selectedPhase, setSelectedPhase] = useState<string>("menstrual");
  const [selectedTemperament, setSelectedTemperament] = useState<string>("DAMAVI");

  const current = phases.find((phase) => phase.key === selectedPhase);
  const recommendations = current?.recommendations[selectedTemperament as keyof typeof current.recommendations];

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <LeafyGreen className="h-6 w-6 text-green-600" /> Cycle Care
          </CardTitle>
          <CardDescription>
            Get personalized advice based on your cycle phase and temperament type.
          </CardDescription>
        </CardHeader>
        <div className="px-6 pb-6 space-y-6">
          {/* Temperament Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Select Your Temperament:</label>
            <Select value={selectedTemperament} onValueChange={setSelectedTemperament}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {temperaments.map((temp) => (
                  <SelectItem key={temp.key} value={temp.key}>
                    <span className={temp.color}>{temp.label}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Phase Selection */}
          <div className="flex flex-wrap gap-2 justify-center">
            {phases.map((phase) => (
              <button
                key={phase.key}
                className={`px-3 py-1.5 rounded-full border text-sm 
                  ${selectedPhase === phase.key
                  ? "bg-primary text-primary-foreground font-semibold"
                  : "bg-muted text-muted-foreground border-muted-foreground hover:bg-accent hover:text-foreground"}`}
                onClick={() => setSelectedPhase(phase.key)}
              >
                <span className="flex items-center gap-1">
                  {phase.icon}
                  {phase.label}
                </span>
              </button>
            ))}
          </div>

          {/* Recommendations Grid */}
          <div className="grid md:grid-cols-3 gap-6">
            {/* Diet Section */}
            <section className="bg-gradient-to-br from-emerald-50 to-green-100 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-3">
                <img src={dietIcon} alt="Diet" className="w-8 h-8 rounded-full object-cover" />
                <h3 className="font-semibold text-lg text-emerald-700">Diet</h3>
              </div>
              <ul className="space-y-2 text-sm text-emerald-800">
                {recommendations?.diet.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-emerald-600 mt-1">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Exercise Section */}
            <section className="bg-gradient-to-br from-indigo-50 to-blue-100 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-3">
                <img src={exerciseIcon} alt="Exercise" className="w-8 h-8 rounded-full object-cover" />
                <h3 className="font-semibold text-lg text-indigo-700">Exercise</h3>
              </div>
              <ul className="space-y-2 text-sm text-indigo-800">
                {recommendations?.exercise.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-indigo-600 mt-1">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Stress Management Section */}
            <section className="bg-gradient-to-br from-pink-50 to-rose-100 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-3">
                <img src={stressIcon} alt="Stress Management" className="w-8 h-8 rounded-full object-cover" />
                <h3 className="font-semibold text-lg text-pink-700">Stress Management</h3>
              </div>
              <ul className="space-y-2 text-sm text-pink-800">
                {recommendations?.stress.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-pink-600 mt-1">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AICycleTracker;
