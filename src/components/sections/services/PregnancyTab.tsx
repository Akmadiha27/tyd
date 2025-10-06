
import { useState } from "react";
import { CalendarPlus } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { format, differenceInDays, differenceInWeeks } from "date-fns";

function calculatePregnancyInfo(lmp?: Date) {
  if (!lmp) return { weeks: null, days: null, dueDate: null, totalDays: null };
  
  const now = new Date();
  const totalDays = differenceInDays(now, lmp);
  const weeks = Math.floor(totalDays / 7);
  const remainingDays = totalDays % 7;
  
  const dueDate = new Date(lmp);
  dueDate.setDate(lmp.getDate() + 280); // 280 days (40 weeks)
  
  return { 
    weeks: weeks >= 0 ? weeks : 0, 
    days: remainingDays >= 0 ? remainingDays : 0, 
    dueDate,
    totalDays: totalDays >= 0 ? totalDays : 0
  };
}

export const PregnancyTab = () => {
  const [pregLmp, setPregLmp] = useState<Date | undefined>(undefined);
  const { weeks: pregWeeks, days: pregDays, dueDate: predictedDueDate, totalDays } = calculatePregnancyInfo(pregLmp);

  const formatPregnancyDuration = () => {
    if (pregWeeks === null || pregDays === null) return "--";
    
    if (pregWeeks === 0) {
      return `${pregDays} day${pregDays !== 1 ? 's' : ''}`;
    } else if (pregDays === 0) {
      return `${pregWeeks} week${pregWeeks !== 1 ? 's' : ''}`;
    } else {
      return `${pregWeeks} week${pregWeeks !== 1 ? 's' : ''}, ${pregDays} day${pregDays !== 1 ? 's' : ''}`;
    }
  };

  const getPregnancyStage = () => {
    if (!totalDays) return "";
    
    if (totalDays <= 14) {
      return "Conception & Implantation Period";
    } else if (totalDays <= 84) { // 12 weeks
      return "First Trimester";
    } else if (totalDays <= 196) { // 28 weeks
      return "Second Trimester";
    } else {
      return "Third Trimester";
    }
  };

  return (
    <div className="flex flex-col md:flex-row md:items-center gap-8 md:gap-16">
      <div className="flex-1 flex flex-col items-center md:items-start text-center md:text-left">
        <div className="mb-4 flex items-center gap-2">
          <CalendarPlus className="h-8 w-8 text-blue-700" />
          <h3 className="text-2xl md:text-3xl font-bold text-blue-900">
            AI Pregnancy Tracker
          </h3>
        </div>
        <ul className="mb-6 text-blue-800 space-y-2">
          <li className="flex items-center gap-2">🤰
            <span>
              Select the first day of your last period to track your daily pregnancy progress and estimated due date.
            </span>
          </li>
          <li className="flex items-center gap-2">🍼
            <span>
              Our tracker provides daily updates showing exactly how far along you are in your pregnancy journey.
            </span>
          </li>
        </ul>
        
        {pregLmp && (
          <div className="bg-blue-100 text-blue-900 rounded-lg shadow p-4 mt-4 max-w-sm w-full">
            <div className="font-medium mb-2">
              <span className="text-lg font-bold text-blue-800">
                {formatPregnancyDuration()}
              </span>
              <span className="text-sm block text-blue-600">pregnant</span>
            </div>
            
            <div className="mb-2">
              <span className="font-medium">Stage: </span>
              <span className="font-bold text-blue-800">
                {getPregnancyStage()}
              </span>
            </div>
            
            <div className="mb-2">
              <span className="font-medium">Total Days: </span>
              <span className="font-bold">
                {totalDays || "--"}
              </span>
            </div>
            
            <div className="border-t border-blue-200 pt-2 mt-2">
              <span className="font-medium">Estimated Due Date: </span>
              <span className="font-bold text-blue-800">
                {predictedDueDate?.toLocaleDateString() || "--"}
              </span>
            </div>
            
            {pregLmp && (
              <div className="mt-2 text-xs text-blue-600">
                Last period started: {format(pregLmp, "MMM d, yyyy")}
              </div>
            )}
          </div>
        )}
      </div>
      
      <div className="flex-1 flex justify-center">
        <div className="bg-white rounded-lg shadow-lg p-4 max-w-xs">
          <Calendar
            mode="single"
            selected={pregLmp}
            onSelect={setPregLmp}
            captionLayout="dropdown"
            fromYear={new Date().getFullYear() - 2}
            toYear={new Date().getFullYear() + 1}
          />
          <div className="text-xs text-gray-500 mt-2 text-center">
            Select your last period start date for daily tracking.
          </div>
        </div>
      </div>
    </div>
  );
};
