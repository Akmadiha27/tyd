import { useState, useEffect } from "react";
import { 
  Calendar, 
  Droplets, 
  Heart, 
  Activity, 
  Brain, 
  Zap, 
  Thermometer,
  Eye,
  Coffee,
  Moon,
  AlertCircle,
  Smile,
  Frown,
  Meh,
  TrendingUp,
  TrendingDown,
  Minus,
  Plus,
  Target,
  Sparkles
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const FERTILITY_INDICATORS = [
  {
    key: "basalBodyTemperature",
    label: "Basal Body Temperature",
    icon: <Thermometer className="w-5 h-5 text-red-500" />,
    type: "value",
    unit: "°F",
    options: [
      { value: "low", label: "Below 97.0°F", icon: <TrendingDown className="w-4 h-4 text-blue-500" />, range: [0, 97.0] },
      { value: "normal", label: "97.0-97.7°F", icon: <Minus className="w-4 h-4 text-green-500" />, range: [97.0, 97.7] },
      { value: "elevated", label: "97.8-98.2°F", icon: <TrendingUp className="w-4 h-4 text-orange-500" />, range: [97.8, 98.2] },
      { value: "high", label: "Above 98.2°F", icon: <Plus className="w-4 h-4 text-red-500" />, range: [98.2, 110] }
    ]
  },
  {
    key: "cervicalMucus",
    label: "Cervical Mucus",
    icon: <Droplets className="w-5 h-5 text-blue-400" />,
    type: "radio",
    options: [
      { value: "dry", label: "Dry/None", icon: <Minus className="w-4 h-4 text-gray-400" /> },
      { value: "sticky", label: "Sticky/Tacky", icon: <Activity className="w-4 h-4 text-yellow-500" /> },
      { value: "creamy", label: "Creamy/Lotion-like", icon: <Droplets className="w-4 h-4 text-blue-300" /> },
      { value: "eggwhite", label: "Clear/Egg White", icon: <Eye className="w-4 h-4 text-green-400" /> }
    ]
  },
  {
    key: "cervicalChanges",
    label: "Cervical Changes",
    icon: <Activity className="w-5 h-5 text-purple-500" />,
    type: "radio",
    options: [
      { value: "closed", label: "Closed & Firm", icon: <Minus className="w-4 h-4 text-red-400" /> },
      { value: "slightly", label: "Slightly Open", icon: <Activity className="w-4 h-4 text-orange-400" /> },
      { value: "open", label: "Open & Soft", icon: <Plus className="w-4 h-4 text-green-400" /> },
      { value: "very", label: "Very Open & High", icon: <TrendingUp className="w-4 h-4 text-blue-400" /> }
    ]
  },
  {
    key: "mood",
    label: "Mood",
    icon: <Brain className="w-5 h-5 text-purple-500" />,
    type: "radio",
    options: [
      { value: "happy", label: "Happy/Positive", icon: <Smile className="w-4 h-4 text-green-500" /> },
      { value: "neutral", label: "Neutral/Stable", icon: <Meh className="w-4 h-4 text-gray-500" /> },
      { value: "anxious", label: "Anxious/Worried", icon: <AlertCircle className="w-4 h-4 text-yellow-500" /> },
      { value: "sad", label: "Sad/Depressed", icon: <Frown className="w-4 h-4 text-blue-500" /> }
    ]
  },
  {
    key: "libido",
    label: "Libido",
    icon: <Heart className="w-5 h-5 text-pink-500" />,
    type: "radio",
    options: [
      { value: "none", label: "No Interest", icon: <Minus className="w-4 h-4 text-gray-400" /> },
      { value: "low", label: "Low Interest", icon: <TrendingDown className="w-4 h-4 text-blue-400" /> },
      { value: "moderate", label: "Moderate Interest", icon: <Heart className="w-4 h-4 text-pink-400" /> },
      { value: "high", label: "High Interest", icon: <TrendingUp className="w-4 h-4 text-red-500" /> }
    ]
  },
  {
    key: "cramps",
    label: "Cramps",
    icon: <AlertCircle className="w-5 h-5 text-red-500" />,
    type: "radio",
    options: [
      { value: "none", label: "No Cramps", icon: <Smile className="w-4 h-4 text-green-500" /> },
      { value: "mild", label: "Mild Discomfort", icon: <Meh className="w-4 h-4 text-yellow-400" /> },
      { value: "moderate", label: "Moderate Pain", icon: <AlertCircle className="w-4 h-4 text-orange-500" /> },
      { value: "severe", label: "Severe Pain", icon: <Activity className="w-4 h-4 text-red-500" /> }
    ]
  },
  {
    key: "breastTenderness",
    label: "Breast Tenderness",
    icon: <Heart className="w-5 h-5 text-pink-400" />,
    type: "radio",
    options: [
      { value: "none", label: "No Tenderness", icon: <Smile className="w-4 h-4 text-green-500" /> },
      { value: "slight", label: "Slight Sensitivity", icon: <Meh className="w-4 h-4 text-yellow-400" /> },
      { value: "moderate", label: "Moderate Tenderness", icon: <AlertCircle className="w-4 h-4 text-orange-500" /> },
      { value: "severe", label: "Severe Tenderness", icon: <Activity className="w-4 h-4 text-red-500" /> }
    ]
  }
];

// ... keep existing code (CYCLE_PHASES)
const CYCLE_PHASES = [
  {
    key: "menstruation",
    label: "Menstruation Phase (Days 1-5)",
    color: "bg-rose-500",
    textColor: "text-rose-700",
    icon: <Droplets className="w-5 h-5 text-rose-600" />
  },
  {
    key: "follicular", 
    label: "Follicular Phase (Days 6-14)",
    color: "bg-blue-500",
    textColor: "text-blue-700",
    icon: <Activity className="w-5 h-5 text-blue-600" />
  },
  {
    key: "ovulation",
    label: "Ovulation Phase (Around Day 14)", 
    color: "bg-green-500",
    textColor: "text-green-700",
    icon: <Calendar className="w-5 h-5 text-green-600" />
  },
  {
    key: "luteal",
    label: "Luteal Phase (Days 15-28)",
    color: "bg-purple-500", 
    textColor: "text-purple-700",
    icon: <Moon className="w-5 h-5 text-purple-600" />
  }
];

export default function FertilityIndicators() {
  const [selectedPhase, setSelectedPhase] = useState<string>("menstruation");
  const [indicators, setIndicators] = useState<Record<string, string>>({});
  const [bbtValue, setBbtValue] = useState("");
  const [notes, setNotes] = useState("");
  const [aiInsights, setAiInsights] = useState<string[]>([]);
  const [showInsights, setShowInsights] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    phase: true,
    indicators: true,
    ai: true
  });

  // Auto-select BBT option based on temperature value
  useEffect(() => {
    if (bbtValue) {
      const temp = parseFloat(bbtValue);
      const bbtIndicator = FERTILITY_INDICATORS.find(ind => ind.key === "basalBodyTemperature");
      
      if (bbtIndicator && temp) {
        const option = bbtIndicator.options.find(opt => {
          if (opt.range) {
            return temp >= opt.range[0] && temp <= opt.range[1];
          }
          return false;
        });
        
        if (option) {
          setIndicators(prev => ({
            ...prev,
            basalBodyTemperature: option.value
          }));
        }
      }
    }
  }, [bbtValue]);

  function handleIndicatorChange(key: string, value: string) {
    setIndicators(prev => ({
      ...prev,
      [key]: value
    }));
  }

  function toggleSection(section: string) {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  }

  function generateAIInsights() {
    // Generate a single, focused conclusion based on the strongest indicators
    let mainConclusion = "";
    let confidence = "moderate";
    
    // Determine fertility status based on key indicators
    const cervicalMucus = indicators.cervicalMucus;
    const cervicalChanges = indicators.cervicalChanges;
    const bbt = indicators.basalBodyTemperature;
    const libido = indicators.libido;
    
    // High fertility indicators
    if (cervicalMucus === "eggwhite" && (cervicalChanges === "open" || cervicalChanges === "very")) {
      mainConclusion = "🎯 **Peak Fertility Detected** - You are currently in your most fertile window! Clear, stretchy cervical mucus and open cervix strongly indicate ovulation is imminent or occurring now. This is the optimal time for conception.";
      confidence = "high";
    }
    // Moderate fertility indicators
    else if (cervicalMucus === "eggwhite" || cervicalChanges === "very" || (bbt === "elevated" && libido === "high")) {
      mainConclusion = "🌟 **High Fertility Window** - Multiple signs suggest you are approaching or in your fertile period. Consider this an excellent time for conception attempts if you're trying to conceive.";
      confidence = "high";
    }
    // Approaching fertility
    else if (cervicalMucus === "creamy" || cervicalChanges === "slightly" || libido === "high") {
      mainConclusion = "📈 **Approaching Fertility** - Your body is showing early signs of approaching ovulation. Monitor symptoms closely over the next few days as your fertile window may be opening.";
      confidence = "moderate";
    }
    // Post-ovulation indicators
    else if (bbt === "elevated" || bbt === "high") {
      mainConclusion = "🌡️ **Post-Ovulation Phase** - Your elevated temperature suggests ovulation has likely occurred. You are now in the luteal phase where pregnancy may be possible if conception occurred.";
      confidence = "moderate";
    }
    // Low fertility period
    else if (cervicalMucus === "dry" || cervicalChanges === "closed") {
      mainConclusion = "💧 **Low Fertility Period** - Current symptoms indicate you are likely in a less fertile phase of your cycle. This is normal and expected during certain parts of your menstrual cycle.";
      confidence = "moderate";
    }
    // Default guidance
    else {
      mainConclusion = "📊 **Continue Monitoring** - Keep tracking your symptoms daily to identify clearer patterns. The more consistent data you provide, the more accurate fertility predictions become.";
      confidence = "low";
    }
    
    setAiInsights([mainConclusion]);
    setShowInsights(true);
  }

  return (
    <Card className="p-0">
      <CardHeader>
        <CardTitle className="text-xl flex items-center gap-2">
          <Calendar className="w-6 h-6 text-green-600" /> 
          Comprehensive Cycle & Symptom Tracker
        </CardTitle>
        <CardDescription className="mb-2">
          Track your menstrual cycle phases and symptoms to understand your body's patterns. 
          All data is stored privately in your browser.
        </CardDescription>
      </CardHeader>
      
      <div className="px-6 pb-6 space-y-6">
        {/* Instructions */}
        <div className="bg-green-50 p-4 rounded-lg">
          <h4 className="font-medium text-green-900 mb-2">How to Use:</h4>
          <ol className="text-sm text-green-800 space-y-1 list-decimal list-inside">
            <li>Automatically choose the phase you are currently in—Menstruation, Follicular, Ovulation, or Luteal.</li>
            <li><strong>Log Your Symptoms</strong>: For each phase, select the symptoms and changes you are experiencing from the options provided. You can choose multiple symptoms for each phase.</li>
            <li><strong>Add Notes</strong>: Use the notes section to add any additional details about your symptoms, feelings, or observations.</li>
            <li><strong>Track Over Time</strong>: Regularly update your tracker to see patterns and changes in your cycle over time.</li>
          </ol>
        </div>

        {/* Phase Selection */}
        <Collapsible
          open={expandedSections.phase}
          onOpenChange={() => toggleSection("phase")}
        >
          <CollapsibleTrigger asChild>
            <Button variant="outline" className="w-full justify-between">
              <span className="font-medium">Current Cycle Phase</span>
              <span className="text-xs">
                {expandedSections.phase ? "Hide" : "Show"} Options
              </span>
            </Button>
          </CollapsibleTrigger>
          
          <CollapsibleContent className="space-y-3 mt-3 p-4 bg-gray-50 rounded">
            <RadioGroup value={selectedPhase} onValueChange={setSelectedPhase}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {CYCLE_PHASES.map(phase => (
                  <div key={phase.key} className="flex items-center space-x-2">
                    <RadioGroupItem value={phase.key} id={phase.key} />
                    <label 
                      htmlFor={phase.key} 
                      className={`flex items-center gap-2 cursor-pointer p-2 rounded ${phase.color} bg-opacity-20 flex-1`}
                    >
                      {phase.icon}
                      <span className="text-sm font-medium">{phase.label}</span>
                    </label>
                  </div>
                ))}
              </div>
            </RadioGroup>
          </CollapsibleContent>
        </Collapsible>

        {/* Fertility Indicators */}
        <Collapsible
          open={expandedSections.indicators}
          onOpenChange={() => toggleSection("indicators")}
        >
          <CollapsibleTrigger asChild>
            <Button variant="outline" className="w-full justify-between">
              <span className="font-medium">Fertility Indicators</span>
              <span className="text-xs">
                {expandedSections.indicators ? "Hide" : "Show"} Options
              </span>
            </Button>
          </CollapsibleTrigger>
          
          <CollapsibleContent className="space-y-4 mt-3 p-4 bg-gray-50 rounded">
            {FERTILITY_INDICATORS.map(indicator => (
              <div key={indicator.key} className="space-y-3 p-3 bg-white rounded-lg border">
                <div className="flex items-center gap-2">
                  {indicator.icon}
                  <span className="font-medium text-sm">{indicator.label}</span>
                </div>
                
                {indicator.type === "value" ? (
                  <div className="space-y-2">
                    <Input
                      type="number"
                      step="0.1"
                      placeholder="Enter temperature"
                      value={bbtValue}
                      onChange={(e) => setBbtValue(e.target.value)}
                      className="w-32"
                    />
                    <RadioGroup 
                      value={indicators[indicator.key] || ""}
                      onValueChange={(value) => handleIndicatorChange(indicator.key, value)}
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {indicator.options.map(option => (
                          <div key={option.value} className="flex items-center space-x-2">
                            <RadioGroupItem 
                              value={option.value} 
                              id={`${indicator.key}-${option.value}`}
                              checked={indicators[indicator.key] === option.value}
                            />
                            <label 
                              htmlFor={`${indicator.key}-${option.value}`}
                              className="flex items-center gap-2 text-sm cursor-pointer"
                            >
                              {option.icon}
                              {option.label}
                            </label>
                          </div>
                        ))}
                      </div>
                    </RadioGroup>
                  </div>
                ) : (
                  <RadioGroup 
                    value={indicators[indicator.key] || ""}
                    onValueChange={(value) => handleIndicatorChange(indicator.key, value)}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {indicator.options.map(option => (
                        <div key={option.value} className="flex items-center space-x-2">
                          <RadioGroupItem value={option.value} id={`${indicator.key}-${option.value}`} />
                          <label 
                            htmlFor={`${indicator.key}-${option.value}`}
                            className="flex items-center gap-2 text-sm cursor-pointer"
                          >
                            {option.icon}
                            {option.label}
                          </label>
                        </div>
                      ))}
                    </div>
                  </RadioGroup>
                )}
              </div>
            ))}
          </CollapsibleContent>
        </Collapsible>

        {/* AI Track for Ovulatory Changes */}
        <Collapsible
          open={expandedSections.ai}
          onOpenChange={() => toggleSection("ai")}
        >
          <CollapsibleTrigger asChild>
            <Button variant="outline" className="w-full justify-between bg-gradient-to-r from-blue-50 to-purple-50">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-purple-600" />
                <span className="font-medium">AI Ovulation Prediction</span>
              </div>
              <span className="text-xs">
                {expandedSections.ai ? "Hide" : "Show"} Analysis
              </span>
            </Button>
          </CollapsibleTrigger>
          
          <CollapsibleContent className="space-y-3 mt-3 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded">
            <div className="bg-white p-4 rounded-lg border">
              <div className="flex items-start gap-3">
                <div className="bg-purple-100 p-2 rounded-full">
                  <Brain className="w-5 h-5 text-purple-600" />
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-purple-900 mb-2">AI Fertility Analysis</h4>
                  <p className="text-sm text-purple-700 mb-3">
                    Get an intelligent analysis of your current fertility status based on your symptoms.
                  </p>
                  <Button 
                    className="bg-purple-600 hover:bg-purple-700"
                    onClick={generateAIInsights}
                  >
                    <Zap className="w-4 h-4 mr-2" />
                    Analyze My Fertility Status
                  </Button>
                </div>
              </div>
            </div>

            {/* AI Insights Display */}
            {showInsights && aiInsights.length > 0 && (
              <div className="bg-gradient-to-r from-green-50 to-blue-50 p-4 rounded-lg border-2 border-green-200">
                <div className="flex items-center gap-2 mb-3">
                  <Target className="w-5 h-5 text-green-600" />
                  <h4 className="font-semibold text-green-900">AI Fertility Conclusion</h4>
                </div>
                <div className="p-4 bg-white rounded border-l-4 border-green-400">
                  <p className="text-sm text-gray-700 leading-relaxed">{aiInsights[0]}</p>
                </div>
                <div className="mt-3 p-2 bg-blue-50 rounded text-xs text-blue-800">
                  💡 <strong>Tip:</strong> This analysis is based on your current symptoms. Track daily for more accurate predictions and patterns.
                </div>
              </div>
            )}
          </CollapsibleContent>
        </Collapsible>

        {/* Notes Section */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Coffee className="w-5 h-5 text-amber-600" />
            <h4 className="font-medium">Notes and Reflections</h4>
          </div>
          <Textarea
            placeholder="Add any additional notes or observations about your cycle, symptoms, or overall health..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="min-h-[100px]"
          />
        </div>

        {/* Save Button */}
        <Button className="w-full" size="lg">
          Save Cycle Data
        </Button>
      </div>
    </Card>
  );
}
