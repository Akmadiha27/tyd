
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import FadeInSection from "@/components/FadeInSection";

interface HeroProps {
  onStartJourney?: () => void;
}

const Hero = ({ onStartJourney }: HeroProps) => {
  const { user, loading, signInWithGoogle } = useAuth();

  const handleStartJourney = async () => {
    if (user && onStartJourney) {
      onStartJourney();
    } else if (!loading) {
      try {
        await signInWithGoogle();
      } catch (error) {
        console.error('Google sign in error:', error);
      }
    }
  };

  return (
    <section
      id="home"
      className="relative flex flex-col lg:flex-row items-stretch min-h-[80vh]"
    >
      {/* Left Column - Image */}
      <FadeInSection direction="left" delay={0.2} className="relative w-full lg:w-1/2 flex items-center justify-center p-4 lg:p-8">
        <img
          src="/lovable-uploads/63a46cf8-ab4b-4376-b954-aef8d3a52e90.png"
          alt="Mother tenderly holding her baby in an intimate, loving embrace"
          className="w-full h-full max-h-[50vh] lg:max-h-[70vh] object-contain rounded-2xl"
        />
      </FadeInSection>
      
      {/* Right Column - Content with sparkle background */}
      <FadeInSection direction="right" delay={0.4} className="relative w-full lg:w-1/2 flex flex-col items-center lg:items-start justify-center px-6 lg:px-12 py-8 lg:py-16 overflow-hidden">
        {/* Subtle sparkle background */}
        <div className="absolute inset-0 opacity-15">
          <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-white rounded-full animate-pulse shadow-[0_0_10px_rgba(255,255,255,0.8)]" style={{ animationDelay: "0s" }}></div>
          <div className="absolute top-1/3 right-1/4 w-0.5 h-0.5 bg-primary/40 rounded-full animate-pulse shadow-[0_0_8px_rgba(168,85,247,0.6)]" style={{ animationDelay: "1s" }}></div>
          <div className="absolute bottom-1/3 left-1/3 w-1.5 h-1.5 bg-white/60 rounded-full animate-pulse shadow-[0_0_12px_rgba(255,255,255,0.7)]" style={{ animationDelay: "2s" }}></div>
          <div className="absolute top-2/3 right-1/3 w-0.5 h-0.5 bg-secondary/30 rounded-full animate-pulse shadow-[0_0_6px_rgba(236,72,153,0.5)]" style={{ animationDelay: "3s" }}></div>
          <div className="absolute bottom-1/4 right-1/2 w-1 h-1 bg-white/40 rounded-full animate-pulse shadow-[0_0_10px_rgba(255,255,255,0.6)]" style={{ animationDelay: "1.5s" }}></div>
          <div className="absolute top-1/2 left-1/6 w-0.5 h-0.5 bg-primary/20 rounded-full animate-pulse shadow-[0_0_8px_rgba(168,85,247,0.4)]" style={{ animationDelay: "2.5s" }}></div>
          <div className="absolute top-1/6 right-1/5 w-0.5 h-0.5 bg-white/30 rounded-full animate-pulse shadow-[0_0_6px_rgba(255,255,255,0.5)]" style={{ animationDelay: "0.8s" }}></div>
          <div className="absolute bottom-1/6 left-1/2 w-1 h-1 bg-primary/25 rounded-full animate-pulse shadow-[0_0_10px_rgba(168,85,247,0.5)]" style={{ animationDelay: "2.2s" }}></div>
        </div>

        {/* Enhanced Call-to-Action Section */}
        <div className="mt-6 md:mt-8 flex flex-col items-center lg:items-start space-y-3 md:space-y-4 relative z-10">
          <h1 className="text-center lg:text-left text-white text-2xl sm:text-3xl md:text-4xl lg:text-5xl max-w-2xl font-bold tracking-wide px-2 lg:px-0 drop-shadow-[0_4px_6px_rgba(0,0,0,0.7)] text-shadow-[2px_2px_4px_rgba(0,0,0,0.8)]" style={{
            textShadow: '2px 2px 4px rgba(0,0,0,0.8), 0 0 10px rgba(255,255,255,0.3)'
          }}>
            {user 
              ? `Welcome back, ${user.user_metadata?.full_name || user.email}! Continue your personalized fertility journey`
              : "Embark on a holistic fertility journey for a natural path to conception."
            }
          </h1>
          
          {!loading && (
            <div className="relative w-full max-w-sm md:max-w-md">
              {/* Pastel background glow positioned below the image */}
              <div className="absolute inset-0 bg-gradient-to-r from-rose-200/30 via-lavender-200/30 to-sky-200/30 rounded-2xl md:rounded-3xl blur-xl transform translate-y-2 scale-110 animate-[float-slow_8s_ease-in-out_infinite]" />
              <Button
                size="lg"
                className="relative w-full overflow-hidden bg-gradient-to-r from-primary via-secondary to-primary text-white font-bold px-8 md:px-16 py-4 md:py-8 text-lg md:text-2xl shadow-2xl hover:shadow-[0_0_40px_rgba(168,85,247,0.6)] transition-all duration-300 transform hover:scale-105 active:scale-95 border-2 md:border-3 border-white/40 hover:border-white/70 rounded-2xl md:rounded-3xl backdrop-blur-sm touch-manipulation"
                onClick={handleStartJourney}
              >
                <span className="relative z-10 flex items-center justify-center gap-2 md:gap-4">
                  <span className="text-xl md:text-3xl">✨</span>
                  <span className="text-center">Consultation at just ₹199/-</span>
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-white/20 via-purple-100/15 to-white/20 opacity-0 hover:opacity-100 transition-opacity duration-700 rounded-2xl md:rounded-3xl" />
              </Button>
            </div>
          )}
          
          <div className="flex items-center gap-2 text-xs sm:text-sm text-white/90 mt-3 md:mt-4 font-semibold text-center px-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]">
            <span className="w-1.5 h-1.5 md:w-2 md:h-2 bg-green-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.8)]"></span>
            <span>Personalized • Scientifically-backed • Natural Fertility Solutions</span>
          </div>
        </div>
      </FadeInSection>

    </section>
  );
};

export default Hero;
