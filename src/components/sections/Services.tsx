
import { Tabs, TabsContent } from "@/components/ui/tabs";
import AICycleTracker from "./AICycleTracker";
import MizajAssessment from "./MizajAssessment";
import FertilityIndicators from "./FertilityIndicators";
import { ServicesNav } from "./services/ServicesNav";
import { OvulationTab } from "./services/OvulationTab";
import { PregnancyTab } from "./services/PregnancyTab";

const Services = () => {
  return (
    <section id="services" className="py-16 md:py-24">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800">Our Services</h2>
          <p className="text-gray-600 mt-2">Teleconsultation services tailored for your natural fertility journey.</p>
        </div>
        <Tabs defaultValue="ovulation" className="w-full">
          <ServicesNav />
          
          {/* Ovulation Tab */}
          <TabsContent value="ovulation">
            <OvulationTab />
          </TabsContent>
          
          {/* Pregnancy Tracker Tab */}
          <TabsContent value="pregnancy">
            <PregnancyTab />
          </TabsContent>
          
          {/* Cycle AI Tracking Tab */}
          <TabsContent value="cycle-ai">
            <div className="flex flex-col items-center">
              <AICycleTracker />
            </div>
          </TabsContent>
          
          {/* Symptom Tab */}
          <TabsContent value="symptom">
            <div className="flex flex-col items-center justify-center max-w-2xl mx-auto w-full">
              <FertilityIndicators />
            </div>
          </TabsContent>
          
          {/* Mizaj Tab (Temperament Assessment) */}
          <TabsContent value="mizaj">
            <div className="flex flex-col items-center justify-center">
              <MizajAssessment />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
};

export default Services;
