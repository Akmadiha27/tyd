import { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, CheckCircle } from "lucide-react";

const questions = [
  {
    key: "bodyType",
    label: "Body Type",
    options: [
      { value: "muscularBroad", label: "Muscular & Broad" },
      { value: "fattyBroad", label: "Fatty & Broad" },
      { value: "muscularThin", label: "Muscular & Thin" },
      { value: "skeletal", label: "Skeletal" },
    ],
  },
  {
    key: "complexion",
    label: "Complexion",
    options: [
      { value: "ruddy", label: "Ruddy (Reddish)" },
      { value: "cheerful", label: "Chalky (Whitish)" },
      { value: "pale", label: "Pale (Yellowish)" },
      { value: "purple", label: "Purple (Blackish)" },
    ],
  },
  {
    key: "hairTexture",
    label: "Hair Texture",
    options: [
      { value: "thickLusty", label: "Thick, Lusty" },
      { value: "thinStraightSlow", label: "Thin, Straight Slow" },
      { value: "thickCurly", label: "Thick, Curly" },
      { value: "straightExcessive", label: "Straight Excessive" },
    ],
  },
  {
    key: "appetite",
    label: "Appetite",
    options: [
      { value: "average", label: "Average" },
      { value: "less", label: "Less" },
      { value: "increased", label: "Increased" },
      { value: "false", label: "False" },
    ],
  },
  {
    key: "thirst",
    label: "Thirst",
    options: [
      { value: "average", label: "Average" },
      { value: "less", label: "Less" },
      { value: "increased", label: "Increased" },
      { value: "decreased", label: "Decreased" },
    ],
  },
  {
    key: "digestion",
    label: "Digestion",
    options: [
      { value: "average", label: "Average" },
      { value: "poor", label: "Poor" },
      { value: "strong", label: "Strong" },
      { value: "irregular", label: "Irregular" },
    ],
  },
  {
    key: "sleep",
    label: "Sleep",
    options: [
      { value: "6to8", label: "6-8 hours" },
      { value: "excessive", label: "In Excessive" },
      { value: "inadequate", label: "Inadequate" },
      { value: "insomnia", label: "Insomnia" },
    ],
  },
  {
    key: "activity",
    label: "Physical Activity Level",
    options: [
      { value: "average", label: "Average" },
      { value: "lazy", label: "Lazy" },
      { value: "hyperactive", label: "Hyperactive" },
      { value: "lessActive", label: "Less active" },
    ],
  },
  {
    key: "speech",
    label: "Speech Pattern",
    options: [
      { value: "average", label: "Average" },
      { value: "lazy", label: "Lazy" },
      { value: "quick", label: "Quick speech" },
      { value: "slow", label: "Slow in rate" },
    ],
  },
  {
    key: "pulseRate",
    label: "Pulse Rate",
    options: [
      { value: "normal", label: "Normal" },
      { value: "slow", label: "Slow" },
      { value: "rapid", label: "Rapid" },
      { value: "slow2", label: "Slow in rate" },
    ],
  },
  {
    key: "response",
    label: "Response to External Stimuli",
    options: [
      { value: "aggressive", label: "Aggressively responds" },
      { value: "weak", label: "Weakly responds" },
      { value: "brave", label: "Bravely responds" },
      { value: "coward", label: "Cowardly responds" },
    ],
  },
  {
    key: "mental",
    label: "Mental Alertness",
    options: [
      { value: "enthusiastic", label: "Enthusiastic & prepared" },
      { value: "dull", label: "Dull, Sluggish" },
      { value: "reactive", label: "Reactive easily provoked" },
      { value: "deep", label: "Deep thinking" },
    ],
  },
  {
    key: "memory",
    label: "Memory",
    options: [
      { value: "goodLong", label: "Good, long term retention" },
      { value: "notGoodShort", label: "Not good, Short term retention" },
      { value: "goodShort", label: "Good, But can't retain for long time" },
      { value: "dontLearn", label: "Don't learn easily but excellent retention" },
    ],
  },
  {
    key: "dreams",
    label: "Dreams",
    options: [
      { value: "red", label: "Red objects" },
      { value: "white", label: "White cold objects" },
      { value: "yellow", label: "Yellow objects" },
      { value: "fearfulBlack", label: "Fearful & Black objects" },
    ],
  },
];

// Scoring map according to description
const temperamentScores: Record<
  string,
  Record<string, [number, number, number, number]>
> = {
  //             DAMAVI   BALGAMI  SAFRAVI   SAWDAVI
  bodyType: {
    muscularBroad:   [1, 0, 0, 0],
    fattyBroad:      [0, 1, 0, 0],
    muscularThin:    [0, 0, 1, 0],
    skeletal:        [0, 0, 0, 1],
  },
  complexion: {
    ruddy:           [1, 0, 0, 0],
    cheerful:        [0, 1, 0, 0],
    pale:            [0, 0, 1, 0],
    purple:          [0, 0, 0, 1],
  },
  hairTexture: {
    thickLusty:      [1, 0, 0, 0],
    thinStraightSlow:[0, 1, 0, 0],
    thickCurly:      [0, 0, 1, 0],
    straightExcessive:[0, 0, 0, 1],
  },
  appetite: {
    average:         [1, 0, 0, 0],
    less:            [0, 1, 0, 0],
    increased:       [0, 0, 1, 0],
    false:           [0, 0, 0, 1],
  },
  thirst: {
    average:         [1, 0, 0, 0],
    less:            [0, 1, 0, 0],
    increased:       [0, 0, 1, 0],
    decreased:       [0, 0, 0, 1],
  },
  digestion: {
    average:         [1, 0, 0, 0],
    poor:            [0, 1, 0, 0],
    strong:          [0, 0, 1, 0],
    irregular:       [0, 0, 0, 1],
  },
  sleep: {
    "6to8":          [1, 0, 0, 0],
    excessive:       [0, 1, 0, 0],
    inadequate:      [0, 0, 1, 0],
    insomnia:        [0, 0, 0, 1],
  },
  activity: {
    average:         [1, 0, 0, 0],
    lazy:            [0, 1, 0, 0],
    hyperactive:     [0, 0, 1, 0],
    lessActive:      [0, 0, 0, 1],
  },
  speech: {
    average:         [1, 0, 0, 0],
    lazy:            [0, 1, 0, 0],
    quick:           [0, 0, 1, 0],
    slow:            [0, 0, 0, 1],
  },
  pulseRate: {
    normal:          [1, 0, 0, 0],
    slow:            [0, 1, 0, 0],
    rapid:           [0, 0, 1, 0],
    slow2:           [0, 0, 0, 1], // treat "slow in rate" same as "slow"
  },
  response: {
    aggressive:      [1, 0, 0, 0],
    weak:            [0, 1, 0, 0],
    brave:           [0, 0, 1, 0],
    coward:          [0, 0, 0, 1],
  },
  mental: {
    enthusiastic:    [1, 0, 0, 0],
    dull:            [0, 1, 0, 0],
    reactive:        [0, 0, 1, 0],
    deep:            [0, 0, 0, 1],
  },
  memory: {
    goodLong:        [1, 0, 0, 0],
    notGoodShort:    [0, 1, 0, 0],
    goodShort:       [0, 0, 1, 0],
    dontLearn:       [0, 0, 0, 1],
  },
  dreams: {
    red:             [1, 0, 0, 0],
    white:           [0, 1, 0, 0],
    yellow:          [0, 0, 1, 0],
    fearfulBlack:    [0, 0, 0, 1],
  },
};

const temperamentLabels = [
  { 
    key: "DAMAVI", 
    color: "text-red-700", 
    label: "DAMAVI (Sanguine)", 
    image: "/lovable-uploads/fc10fc2b-148a-46fe-8866-1c091424e101.png",
    icon: "🌬",
    subtitle: "Hot & Moist",
    foods: ["Cucumbers", "Melons", "Pomegranates", "Apples", "Citrus fruits", "Leafy greens", "Chicken", "Fish", "Legumes", "Light grains"],
    avoid: ["Red meat", "Fried foods", "Spicy foods", "Alcohol", "Excess sweets", "Heavy dairy"],
    smoothie: {
      name: "Mint-Cucumber Smoothie",
      ingredients: ["Cucumber", "Fresh mint", "Lemon", "Aloe vera", "Honey water"]
    },
    massage: {
      type: "Cooling massage (Dalk bil Zait)",
      oils: ["Sandalwood oil", "Rose oil", "Coconut oil"]
    }
  },
  { 
    key: "BALGAMI", 
    color: "text-blue-700", 
    label: "BALGAMI (Phlegmatic)", 
    image: "/lovable-uploads/17f3a087-064a-4680-9b76-e03c434bc81f.png",
    icon: "💧",
    subtitle: "Cold & Moist",
    foods: ["Ginger", "Garlic", "Cinnamon", "Dates", "Figs", "Barley", "Oats", "Lentils", "Steamed vegetables"],
    avoid: ["Excess dairy", "Rice", "Potatoes", "Ice-cold drinks", "Too much sugar", "Excess seafood"],
    smoothie: {
      name: "Date-Ginger Smoothie",
      ingredients: ["Soaked dates", "Fresh ginger", "Almond milk", "Cinnamon powder"]
    },
    massage: {
      type: "Stimulating massage",
      oils: ["Mustard oil", "Sesame oil", "Eucalyptus oil"],
      techniques: ["Lymphatic drainage", "Dry cupping (Hijamat bila Shurt)", "Vigorous scrubbing"]
    }
  },
  { 
    key: "SAFRAVI", 
    color: "text-yellow-700", 
    label: "SAFRAVI (Choleric)", 
    image: "/lovable-uploads/efd1c728-a253-4451-a3ca-61088571f4a8.png",
    icon: "🔥",
    subtitle: "Hot & Dry",
    foods: ["Cucumbers", "Gourds", "Pears", "Yogurt", "Buttermilk", "Coriander", "Fennel", "Mint"],
    avoid: ["Spicy foods", "Oily foods", "Fried foods", "Vinegar", "Excess red meat", "Coffee", "Tea"],
    smoothie: {
      name: "Pear-Rose Smoothie",
      ingredients: ["Pear", "Rose water", "Coconut water", "Basil seeds"]
    },
    massage: {
      type: "Relaxing massage (Swedish massage / Dalk Latif)",
      oils: ["Olive oil", "Rose oil", "Chamomile oil"]
    }
  },
  { 
    key: "SAWDAVI", 
    color: "text-purple-700", 
    label: "SAWDAVI (Melancholic)", 
    image: "/lovable-uploads/abb02170-994c-48a8-a296-4f5fc90327ce.png",
    icon: "🌏",
    subtitle: "Cold & Dry",
    foods: ["Soups", "Bone broth", "Lentils", "Figs", "Prunes", "Olive oil", "Sesame", "Cinnamon", "Nutmeg"],
    avoid: ["Dry foods", "Salty foods", "Eggplant", "Excess beans", "Processed snacks", "Excess caffeine", "Excess alcohol"],
    smoothie: {
      name: "Fig-Almond Smoothie",
      ingredients: ["Figs", "Almonds", "Warm milk", "Honey", "Saffron"]
    },
    massage: {
      type: "Nourishing massage (Nutool – continuous oil pouring)",
      oils: ["Sesame oil", "Almond oil", "Warm olive oil"]
    }
  },
];

function calculateTemperament(state: Record<string, string>): { result: string; description: string } | null {
  let scores = [0, 0, 0, 0]; // DAMAVI, BALGAMI, SAFRAVI, SAWDAVI
  let count = 0;
  for (const q of questions) {
    const answer = state[q.key];
    if (!answer) return null;
    const points = temperamentScores[q.key][answer];
    for (let i = 0; i < scores.length; i++) {
      scores[i] += points[i];
    }
    count++;
  }
  // Normalize to a 0-10 scale for simplicity, although cutoffs can be mapped as needed
  const score = scores.map((val) => (val / count) * 10); // 14 questions
  // Find the highest score
  let maxIdx = 0;
  for (let i = 1; i < score.length; i++) {
    if (score[i] > score[maxIdx]) maxIdx = i;
  }
  let type = "";
  if (score[maxIdx] > 7.5) type = temperamentLabels[maxIdx].key;        // 7.51-10.00
  else if (score[maxIdx] > 5.1) type = temperamentLabels[maxIdx].key;   // 5.10-7.50
  else if (score[maxIdx] > 2.51) type = temperamentLabels[maxIdx].key;  // 2.51-5.00
  else type = temperamentLabels[maxIdx].key;                            // 0.00-2.50

  return { result: temperamentLabels[maxIdx].label, description: `Your temperament type is calculated based on your answers: ${temperamentLabels[maxIdx].label}` };
}

interface MizajAssessmentProps {
  onComplete?: () => void;
}

const MizajAssessment = ({ onComplete }: MizajAssessmentProps) => {
  const [state, setState] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  console.log('MizajAssessment component rendered', { state, submitted });
  
  const result = calculateTemperament(state);
  console.log('Calculated result:', result);

  function handleSelectChange(key: string, value: string) {
    setState((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const result = calculateTemperament(state);
    if (!result) {
      toast.error("Please answer all questions before submitting");
      return;
    }

    setSaving(true);
    try {
      // Store result in localStorage for public access
      const assessmentData = {
        answers: state,
        result: result.result,
        submitted_at: new Date().toISOString(),
        timestamp: Date.now()
      };
      
      localStorage.setItem('mizaj_assessment_result', JSON.stringify(assessmentData));

      setSubmitted(true);
      setSaved(true);
      toast.success("Assessment submitted successfully!");
      
      // Call the onComplete callback if provided
      if (onComplete) {
        onComplete();
      }
    } catch (error) {
      console.error("Error saving assessment:", error);
      toast.error("Failed to save assessment. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  function handleReset() {
    setState({});
    setSubmitted(false);
    setSaved(false);
  }

  return (
    <div className="max-w-xl mx-auto my-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Mizaj (Temperament) Assessment</CardTitle>
          <CardDescription>
            Answer all questions to determine your Unani temperament type.
          </CardDescription>
        </CardHeader>
        <form className="px-6 pb-6 space-y-5" onSubmit={handleSubmit}>
          {questions.map((q) => (
            <div key={q.key} className="flex flex-col gap-2">
              <label className="font-medium">{q.label}</label>
              <Select value={state[q.key] ?? ""} onValueChange={(value) => handleSelectChange(q.key, value)} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {q.options.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
          <div className="flex gap-3">
            <Button 
              type="submit" 
              className="mt-4" 
              disabled={Object.keys(state).length < questions.length || saving}
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : saved ? (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Submitted
                </>
              ) : (
                'Get temperament'
              )}
            </Button>
            <Button 
              type="button" 
              variant="outline" 
              className="mt-4" 
              onClick={handleReset}
              disabled={saving}
            >
              Reset
            </Button>
          </div>
        </form>
        {submitted && result && (
          <div className="p-6 space-y-8">
            {(() => {
              const temperamentInfo = temperamentLabels.find(x => result.result.includes(x.key));
              return (
                <div className="space-y-8">
                  {/* Temperament Result */}
                  <div className="text-center space-y-4">
                    {temperamentInfo?.image && (
                      <div className="flex justify-center">
                        <img 
                          src={temperamentInfo.image} 
                          alt={temperamentInfo.label}
                          className="w-full max-w-lg h-auto object-contain rounded-lg shadow-lg"
                        />
                      </div>
                    )}
                    <div className="space-y-2">
                      <div className="text-4xl">{temperamentInfo?.icon}</div>
                      <div className={`font-bold text-2xl ${temperamentInfo?.color}`}>
                        {result.result}
                      </div>
                      <div className="text-lg font-semibold text-muted-foreground">
                        {temperamentInfo?.subtitle}
                      </div>
                      <div className="text-gray-600">{result.description}</div>
                    </div>
                  </div>

                  {/* Dietary Recommendations */}
                  {temperamentInfo && (
                    <div className="space-y-6 bg-gradient-to-br from-primary/5 to-accent/5 p-6 rounded-lg">
                      <h3 className="text-2xl font-bold text-center mb-6">
                        Your Personalized Mizaj Guide
                      </h3>
                      
                      <div className="grid md:grid-cols-2 gap-6">
                        {/* Recommended Foods */}
                        <div className="bg-white/80 backdrop-blur-sm p-5 rounded-lg shadow-sm border-2 border-green-200">
                          <div className="flex items-center gap-2 mb-4">
                            <span className="text-2xl">✅</span>
                            <h4 className="text-lg font-bold text-green-700">Recommended Foods</h4>
                          </div>
                          <ul className="space-y-2">
                            {temperamentInfo.foods.map((food, idx) => (
                              <li key={idx} className="flex items-start gap-2 text-sm">
                                <span className="text-green-600 mt-0.5">•</span>
                                <span>{food}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Restricted Foods */}
                        <div className="bg-white/80 backdrop-blur-sm p-5 rounded-lg shadow-sm border-2 border-red-200">
                          <div className="flex items-center gap-2 mb-4">
                            <span className="text-2xl">🚫</span>
                            <h4 className="text-lg font-bold text-red-700">Foods to Avoid</h4>
                          </div>
                          <ul className="space-y-2">
                            {temperamentInfo.avoid.map((food, idx) => (
                              <li key={idx} className="flex items-start gap-2 text-sm">
                                <span className="text-red-600 mt-0.5">•</span>
                                <span>{food}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Smoothie Recipe */}
                        <div className="bg-white/80 backdrop-blur-sm p-5 rounded-lg shadow-sm border-2 border-purple-200">
                          <div className="flex items-center gap-2 mb-4">
                            <span className="text-2xl">🥤</span>
                            <h4 className="text-lg font-bold text-purple-700">Signature Smoothie</h4>
                          </div>
                          <div className="space-y-3">
                            <p className="font-semibold text-primary">{temperamentInfo.smoothie.name}</p>
                            <ul className="space-y-1.5">
                              {temperamentInfo.smoothie.ingredients.map((ingredient, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-sm">
                                  <span className="text-purple-600 mt-0.5">•</span>
                                  <span>{ingredient}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {/* Massage & Oils */}
                        <div className="bg-white/80 backdrop-blur-sm p-5 rounded-lg shadow-sm border-2 border-blue-200">
                          <div className="flex items-center gap-2 mb-4">
                            <span className="text-2xl">💆</span>
                            <h4 className="text-lg font-bold text-blue-700">Massage & Oils</h4>
                          </div>
                          <div className="space-y-3">
                            <p className="font-semibold text-primary">{temperamentInfo.massage.type}</p>
                            <div>
                              <p className="text-sm font-medium mb-2">Recommended oils:</p>
                              <ul className="space-y-1.5">
                                {temperamentInfo.massage.oils.map((oil, idx) => (
                                  <li key={idx} className="flex items-start gap-2 text-sm">
                                    <span className="text-blue-600 mt-0.5">•</span>
                                    <span>{oil}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            {temperamentInfo.massage.techniques && (
                              <div>
                                <p className="text-sm font-medium mb-2">Techniques:</p>
                                <ul className="space-y-1.5">
                                  {temperamentInfo.massage.techniques.map((technique, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-sm">
                                      <span className="text-blue-600 mt-0.5">•</span>
                                      <span>{technique}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="mt-6 p-4 bg-primary/10 rounded-lg">
                        <p className="text-sm text-center text-muted-foreground italic">
                          These recommendations are based on traditional Unani principles. 
                          Consult with a healthcare provider before making significant dietary changes.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        )}
      </Card>
    </div>
  );
};

export default MizajAssessment;
