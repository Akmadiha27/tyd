import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Baby, CalendarHeart } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import OvulationPhasesCircle from "@/components/OvulationPhasesCircle";

// Helper to calculate date intervals per phase based on cycle and period length
function calculatePhases(startDate?: Date, periodLength?: number, cycleLength?: number) {
  if (!startDate || !periodLength || !cycleLength) return undefined;

  // Menstrual phase
  const periodEnd = new Date(startDate);
  periodEnd.setDate(startDate.getDate() + (periodLength - 1));
  // Follicular: from day after period ends to fertile window start
  const fertileStart = new Date(startDate);
  fertileStart.setDate(startDate.getDate() + Math.max(10, periodLength));
  const fertileEnd = new Date(startDate);
  fertileEnd.setDate(startDate.getDate() + Math.min(cycleLength - 10, 16));
  // Ovulation day: midpoint of fertile window (commonly day 14 or cycleLength - 14)
  const ovulationDay = new Date(startDate);
  ovulationDay.setDate(startDate.getDate() + cycleLength - 14);
  // Follicular phase
  const follicularEnd = new Date(fertileStart);
  follicularEnd.setDate(fertileStart.getDate() - 1);

  // Luteal: from after fertile window to next period start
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

const PHASES = [
  {
    key: "menstrual",
    label: "Menstrual",
    color: "bg-rose-500",
    text: "text-rose-900",
    desc: "Menstrual phase (period).",
  },
  {
    key: "follicular",
    label: "Follicular",
    color: "bg-blue-400",
    text: "text-blue-900",
    desc: "Follicular phase (before ovulation).",
  },
  {
    key: "fertile",
    label: "Fertile",
    color: "bg-green-400",
    text: "text-green-900",
    desc: "Fertile phase (possible conception).",
  },
  {
    key: "ovulation",
    label: "Ovulation",
    color: "bg-yellow-400",
    text: "text-yellow-900",
    desc: "Ovulation day (most fertile).",
  },
  {
    key: "luteal",
    label: "Luteal",
    color: "bg-purple-400",
    text: "text-purple-900",
    desc: "Luteal phase (after ovulation, before next period).",
  }
];

const OvulationTracker = () => {
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [periodLength, setPeriodLength] = useState(5);
  const [cycleLength, setCycleLength] = useState(28);

  const phases = calculatePhases(startDate, periodLength, cycleLength);

  // Utility to display phase date ranges
  function formatRange(start?: Date, end?: Date) {
    return start && end ? `${format(start, "MMM d")} – ${format(end, "MMM d")}` : "--";
  }

  return (
    <section id="ai-ovulation-tracker" className="py-16 md:py-20 bg-[#C6E2B5]/50">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-16 items-start">
          <div className="flex-1 flex flex-col items-center lg:items-start">
            <div className="mb-4 flex items-center gap-2">
              <CalendarHeart className="h-8 w-8 text-green-700" />
              <h2 className="text-2xl md:text-3xl font-bold text-green-900">
                AI Ovulation Tracker
              </h2>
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
                  Each phase will be highlighted with color, and ovulation day marked for you!
                </span>
              </li>
            </ul>
            <form className="w-full max-w-sm space-y-3">
              <div>
                <label className="block font-medium text-sm mb-1">Last Period Start Date</label>
                <Calendar
                  mode="single"
                  selected={startDate}
                  onSelect={setStartDate}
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
                    value={periodLength}
                    onChange={e => setPeriodLength(Number(e.target.value))}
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
                    value={cycleLength}
                    onChange={e => setCycleLength(Number(e.target.value))}
                  />
                  <span className="block text-xs text-gray-500">days</span>
                </div>
              </div>
            </form>
          </div>

          {/* 2D Cycle Visualization Section */}
          <div className="flex-1 flex flex-col items-center">
            {phases && (
              <div className="w-full max-w-lg">
                <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/30 drop-shadow-lg">
                  <h3 className="text-2xl font-bold text-center mb-6 text-gray-800 bg-gradient-to-r from-green-700 to-green-500 bg-clip-text text-transparent">
                    Your Cycle Phases
                  </h3>
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-green-100/50 to-blue-100/50 rounded-2xl blur-xl"></div>
                    <div className="relative bg-white/80 rounded-2xl p-4 shadow-inner">
                      <OvulationPhasesCircle phases={phases} />
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {startDate && phases && (
              <div className="w-full mt-8 grid grid-cols-1 md:grid-cols-5 gap-6 max-w-3xl">
                {PHASES.map(phase => {
                  if (phase.key === "ovulation") {
                    return (
                      <div key={phase.key} className="flex flex-col items-center">
                        <div
                          className={cn(
                            "w-24 h-24 rounded-full flex items-center justify-center font-bold text-lg shadow-2xl border-4 border-yellow-300 mb-2 transition-transform hover:scale-105",
                            phase.color,
                            phase.text,
                          )}
                          style={{
                            boxShadow: "0 10px 25px rgba(0,0,0,0.2), inset 0 2px 4px rgba(255,255,255,0.3)"
                          }}
                        >
                          {phases.ovulation ? format(phases.ovulation, "MMM d") : "--"}
                        </div>
                        <div className="text-center">
                          <div className="font-semibold text-yellow-700">{phase.label}</div>
                          <div className="text-xs text-gray-600">{phase.desc}</div>
                        </div>
                      </div>
                    );
                  }
                  let range = "";
                  if (phases[phase.key as "menstrual" | "follicular" | "fertile" | "luteal"]) {
                    // @ts-ignore
                    const { start, end } = phases[phase.key];
                    range = formatRange(start, end);
                  }
                  return (
                    <div key={phase.key} className="flex flex-col items-center">
                      <div
                        className={cn(
                          "w-20 h-20 rounded-full flex items-center justify-center font-bold text-sm shadow-xl border-4 mb-2 transition-transform hover:scale-105",
                          phase.color,
                          phase.text,
                        )}
                        style={{
                          borderColor:
                            phase.key === "menstrual"
                              ? "#F43F5E"
                              : phase.key === "follicular"
                              ? "#38BDF8"
                              : phase.key === "fertile"
                              ? "#4ADE80"
                              : phase.key === "luteal"
                              ? "#C084FC"
                              : "",
                          boxShadow: "0 8px 20px rgba(0,0,0,0.15), inset 0 2px 4px rgba(255,255,255,0.2)"
                        }}
                      >
                        {range}
                      </div>
                      <div className="text-center">
                        <div className="font-semibold" style={{
                          color: phase.key === "menstrual" ? "#DC2626" : 
                                 phase.key === "follicular" ? "#0EA5E9" :
                                 phase.key === "fertile" ? "#059669" :
                                 phase.key === "luteal" ? "#9333EA" : "#374151"
                        }}>
                          {phase.label}
                        </div>
                        <div className="text-xs text-gray-600">{phase.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default OvulationTracker;
