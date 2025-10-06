
import { useState } from "react";
import Hero from "@/components/sections/Hero";
import Introduction from "@/components/sections/Introduction";
import Testimonials from "@/components/sections/Testimonials";
import WomenHealthInsights from "@/components/sections/WomenHealthInsights";
import Mission from "@/components/sections/Mission";
import Approach from "@/components/sections/Approach";
import FadeInSection from "@/components/FadeInSection";
import BlissAssistant from "@/components/BlissAssistant";
import ConsultationPopup from "@/components/ConsultationPopup";
import { useAuth } from "@/contexts/AuthContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MainTabsProps {
  openDialog?: 'mission' | 'approach' | 'expertise' | null;
  onCloseDialog?: () => void;
}

export const MainTabs = ({ openDialog, onCloseDialog }: MainTabsProps = {}) => {
  const [isBlissOpen, setIsBlissOpen] = useState(false);
  const [isConsultationPopupOpen, setIsConsultationPopupOpen] = useState(false);
  const [preSelectedPlan, setPreSelectedPlan] = useState<'mizaj' | 'discovery' | 'fertility' | 'premium'>('discovery');
  const { user } = useAuth();

  const handleScheduleConsultation = (plan?: 'mizaj' | 'discovery' | 'fertility' | 'premium') => {
    setPreSelectedPlan(plan || 'discovery');
    setIsConsultationPopupOpen(true);
    setIsBlissOpen(false);
  };

  const handleScheduleMizajAssessment = () => {
    setPreSelectedPlan('mizaj');
    setIsConsultationPopupOpen(true);
    setIsBlissOpen(false);
  };

  const renderContent = () => {
    return (
      <div className="space-y-0">
        <Hero onStartJourney={handleScheduleConsultation} />
        <FadeInSection delay={0.1}>
          <Introduction />
        </FadeInSection>
        {!user && (
          <FadeInSection delay={0.2}>
            <Testimonials />
          </FadeInSection>
        )}
      </div>
    );
  };

  return (
    <div className="w-full">
      {renderContent()}
      
      <ConsultationPopup
        isOpen={isConsultationPopupOpen}
        onClose={() => setIsConsultationPopupOpen(false)}
        preSelectedPlan={preSelectedPlan}
      />
      
      {/* Mission Dialog */}
      <Dialog open={openDialog === 'mission'} onOpenChange={(open) => !open && onCloseDialog?.()}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto bg-background/95 backdrop-blur-xl border-primary/20">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">Our Mission</DialogTitle>
            <Button 
              variant="ghost" 
              size="icon" 
              className="absolute right-4 top-4"
              onClick={() => onCloseDialog?.()}
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogHeader>
          <Mission onViewSuccessStories={() => {}} />
        </DialogContent>
      </Dialog>

      {/* Expertise Dialog */}
      <Dialog open={openDialog === 'expertise'} onOpenChange={(open) => !open && onCloseDialog?.()}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto bg-background/95 backdrop-blur-xl border-primary/20">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">Our Expertise</DialogTitle>
            <Button 
              variant="ghost" 
              size="icon" 
              className="absolute right-4 top-4"
              onClick={() => onCloseDialog?.()}
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogHeader>
          <WomenHealthInsights onScheduleConsultation={handleScheduleConsultation} />
        </DialogContent>
      </Dialog>

      {/* Approach Dialog */}
      <Dialog open={openDialog === 'approach'} onOpenChange={(open) => !open && onCloseDialog?.()}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto bg-background/95 backdrop-blur-xl border-primary/20">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">Discover Mizaj</DialogTitle>
            <Button 
              variant="ghost" 
              size="icon" 
              className="absolute right-4 top-4"
              onClick={() => onCloseDialog?.()}
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogHeader>
          <Approach onScheduleConsultation={handleScheduleMizajAssessment} />
        </DialogContent>
      </Dialog>
      
      <BlissAssistant 
        isOpen={isBlissOpen}
        onToggle={() => setIsBlissOpen(!isBlissOpen)}
        onScheduleConsultation={handleScheduleConsultation}
      />
    </div>
  );
};
