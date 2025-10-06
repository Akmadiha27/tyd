import React from "react";
import useEmblaCarousel from "embla-carousel-react";
import { Button } from "@/components/ui/button";
import ConsultationPopup from "@/components/ConsultationPopup";
import { useAuth } from "@/contexts/AuthContext";
import WomenHealthInsights from "./WomenHealthInsights";
import Mission from "./Mission";
import Approach from "./Approach";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const SLIDE_INTERVAL = 5000;
const PAUSE_EXTENSION = 5000;

const slides = [
  {
    id: "mission",
    title: "Our Mission",
    description:
      "Empower women with the timeless wisdom of Unani medicine — gentle, holistic, and effective.",
    image: "/lovable-uploads/0ceff78a-25e0-4311-b810-b09fc5006906.png",
    alt: "Our Mission visual — Unani medicine inspiration",
    cta: "Explore Mission",
  },
  {
    id: "expertise",
    title: "Our Areas Of Expertise",
    description:
      "From PCOS to Endometriosis — address root causes and optimize the in‑utero environment naturally.",
    image: "/lovable-uploads/c0030344-a991-42f1-80cd-fe657d522a7f.png",
    alt: "Unaniverse Areas of Expertise — PCOS, Endometriosis, Cervicitis, TORCH, Fibroid, PID, Vaginitis, Tubal blockage & Adhesions",
    cta: "View Expertise",
  },
  {
    id: "approach",
    title: "Our Approach",
    description:
      "Personalized care through Mizaj (temperament) — one cohesive plan to solve multiple challenges.",
    image: "/lovable-uploads/approach-mizaj-image.png",
    alt: "Our holistic Unani approach",
    cta: "Discover Approach",
  },
];

const successStories = [
  {
    name: "Sarah's Journey",
    condition: "PCOS to Pregnancy",
    story: "After 3 years of struggling with PCOS, Unani medicine helped regulate my cycles naturally. I conceived within 8 months of treatment.",
    icon: "🌟"
  },
  {
    name: "Amira's Miracle",
    condition: "Endometriosis Recovery",
    story: "Severe endometriosis had me believing I'd never be a mother. Dr. Atqia's holistic approach changed everything. Now I have two beautiful children.",
    icon: "💝"
  },
  {
    name: "Fatima's Hope",
    condition: "Tubal Blockage Cleared",
    story: "Doctors said IVF was my only option due to blocked tubes. Through Unani treatment, my tubes cleared naturally and I conceived twins!",
    icon: "🌸"
  },
];

const AboutShowcase: React.FC = () => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "start" });
  const [selected, setSelected] = React.useState(0);
  const [isConsultationOpen, setConsultationOpen] = React.useState(false);
  const [showWomenHealthInsights, setShowWomenHealthInsights] = React.useState(false);
  const [showSuccessStories, setShowSuccessStories] = React.useState(false);
  const [showMission, setShowMission] = React.useState(false);
  const [showApproach, setShowApproach] = React.useState(false);
  const { user } = useAuth();

  const autoplayRef = React.useRef<number | null>(null);
  const resumeTimeoutRef = React.useRef<number | null>(null);

  const stopAutoplay = React.useCallback(() => {
    if (autoplayRef.current) {
      clearInterval(autoplayRef.current);
      autoplayRef.current = null;
    }
  }, []);

  const startAutoplay = React.useCallback(() => {
    stopAutoplay();
    if (!emblaApi) return;
    autoplayRef.current = window.setInterval(() => emblaApi?.scrollNext(), SLIDE_INTERVAL);
  }, [emblaApi, stopAutoplay]);

  const scheduleResume = React.useCallback(() => {
    if (resumeTimeoutRef.current) {
      clearTimeout(resumeTimeoutRef.current);
    }
    resumeTimeoutRef.current = window.setTimeout(() => {
      startAutoplay();
    }, SLIDE_INTERVAL + PAUSE_EXTENSION);
  }, [startAutoplay]);

  React.useEffect(() => {
    if (!emblaApi) return;

    startAutoplay();

    const onSelect = () => setSelected(emblaApi.selectedScrollSnap());
    const onPointerDown = () => {
      stopAutoplay();
      scheduleResume();
    };

    emblaApi.on("select", onSelect);
    emblaApi.on("pointerDown", onPointerDown);

    return () => {
      stopAutoplay();
      if (resumeTimeoutRef.current) clearTimeout(resumeTimeoutRef.current);
      emblaApi.off("select", onSelect);
      emblaApi.off("pointerDown", onPointerDown);
    };
  }, [emblaApi, startAutoplay, stopAutoplay, scheduleResume]);

  const handleDotClick = (index: number) => {
    emblaApi?.scrollTo(index);
    stopAutoplay();
    scheduleResume();
  };

  const handleButtonClick = (slideId: string) => {
    if (slideId === 'approach') {
      setShowApproach(true);
    } else if (slideId === 'mission') {
      setShowMission(true);
    } else if (slideId === 'expertise') {
      setShowWomenHealthInsights(true);
    }
  };

  if (showWomenHealthInsights) {
    return (
      <div>
        <div className="flex justify-center mb-8">
          <Button 
            variant="outline" 
            onClick={() => setShowWomenHealthInsights(false)}
            className="text-black border-primary hover:bg-primary hover:text-white"
          >
            ← Back to About
          </Button>
        </div>
        <WomenHealthInsights onScheduleConsultation={() => setConsultationOpen(true)} />
        <ConsultationPopup isOpen={isConsultationOpen} onClose={() => setConsultationOpen(false)} />
      </div>
    );
  }

  if (showMission) {
    return (
      <div>
        <div className="flex justify-center mb-8">
          <Button 
            variant="outline" 
            onClick={() => setShowMission(false)}
            className="text-black border-primary hover:bg-primary hover:text-white"
          >
            ← Back to About
          </Button>
        </div>
        <Mission onViewSuccessStories={() => setShowSuccessStories(true)} />
        <Dialog open={showSuccessStories} onOpenChange={setShowSuccessStories}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-center">Success Stories</DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              {successStories.map((story, index) => (
                <div key={index} className="bg-white/60 backdrop-blur-sm rounded-lg p-6 border">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-full flex items-center justify-center">
                      <span className="text-2xl">{story.icon}</span>
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-semibold text-foreground">{story.name}</h3>
                      <p className="text-sm text-muted-foreground">{story.condition}</p>
                    </div>
                  </div>
                  <p className="text-muted-foreground italic">"{story.story}"</p>
                </div>
              ))}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  if (showApproach) {
    return (
      <div>
        <div className="flex justify-center mb-8">
          <Button 
            variant="outline" 
            onClick={() => setShowApproach(false)}
            className="text-black border-primary hover:bg-primary hover:text-white"
          >
            ← Back to About
          </Button>
        </div>
        <Approach onScheduleConsultation={() => setConsultationOpen(true)} />
        <ConsultationPopup isOpen={isConsultationOpen} onClose={() => setConsultationOpen(false)} />
      </div>
    );
  }

  return (
    <section aria-label="About Showcase" className="relative">
      <div
        className="relative overflow-hidden rounded-2xl border backdrop-blur-md shadow-lg max-w-5xl mx-auto px-4 md:px-6"
      >
        <div className="embla" ref={emblaRef}>
          <div className="flex">
            {slides.map((slide, idx) => (
              <article
                key={slide.id}
                className="min-w-0 shrink-0 grow-0 basis-full p-2 md:p-6"
                aria-roledescription="slide"
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-10 items-center">
                  {/* Left: Image */}
                  <div className="order-1">
                    <div className="relative overflow-hidden rounded-xl bg-muted/20 shadow">
                      <img
                        src={slide.image}
                        alt={slide.alt}
                        className="w-full h-64 sm:h-72 md:h-[380px] object-contain"
                        loading="lazy"
                      />
                    </div>
                  </div>

                  {/* Right: Content */}
                  <div className="order-2 lg:pl-4 animate-fade-in">
                    <header className="space-y-2">
                      <h3 className="text-2xl md:text-3xl font-semibold text-foreground">
                        {slide.title}
                      </h3>
                      <p className="text-muted-foreground leading-relaxed max-w-prose">
                        {slide.description}
                      </p>
                    </header>
                    <div className="mt-6">
                      <Button 
                        size="lg" 
                        variant="default" 
                        onClick={() => handleButtonClick(slide.id)}
                        className="text-black font-medium"
                      >
                        {slide.cta}
                      </Button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Progress Dots - vertical on desktop, horizontal on mobile */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2 hidden lg:flex flex-col items-center gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => handleDotClick(i)}
              aria-label={`Go to ${slides[i].title}`}
              className={`transition-all w-2 h-2 rounded-full ${
                selected === i ? "bg-primary scale-125" : "bg-muted-foreground/40 hover:bg-muted-foreground/60"
              }`}
            />
          ))}
        </div>
        <div className="flex lg:hidden justify-center gap-2 p-3">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => handleDotClick(i)}
              aria-label={`Go to ${slides[i].title}`}
              className={`transition-all w-2 h-2 rounded-full ${
                selected === i ? "bg-primary scale-125" : "bg-muted-foreground/40 hover:bg-muted-foreground/60"
              }`}
            />
          ))}
        </div>
      </div>
      <ConsultationPopup isOpen={isConsultationOpen} onClose={() => setConsultationOpen(false)} />
    </section>
  );
};

export default AboutShowcase;
