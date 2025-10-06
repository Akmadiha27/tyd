
import { CalendarClock, CalendarPlus, LeafyGreen, Activity, UserCheck } from "lucide-react";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";

export const ServicesNav = () => {
  return (
    <TabsList className="mb-8 flex justify-center flex-wrap">
      <TabsTrigger value="ovulation" className="flex items-center gap-2">
        <CalendarClock className="h-5 w-5" /> Ovulation
      </TabsTrigger>
      <TabsTrigger value="pregnancy" className="flex items-center gap-2">
        <CalendarPlus className="h-5 w-5" /> Pregnancy tracker
      </TabsTrigger>
      <TabsTrigger value="cycle-ai" className="flex items-center gap-2">
        <LeafyGreen className="h-5 w-5" /> Cycle Care
      </TabsTrigger>
      <TabsTrigger value="symptom" className="flex items-center gap-2">
        <Activity className="h-5 w-5" /> Symptom
      </TabsTrigger>
      <TabsTrigger value="mizaj" className="flex items-center gap-2">
        <UserCheck className="h-5 w-5" /> Mizaj
      </TabsTrigger>
    </TabsList>
  );
};
