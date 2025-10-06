
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface ApproachProps {
  onScheduleConsultation: () => void;
}

const Approach = ({ onScheduleConsultation }: ApproachProps) => {
  return (
    <section id="approach" className="py-20 bg-gradient-to-br from-background/60 to-background/40 backdrop-blur-sm">
      <div className="container mx-auto px-4 md:px-6 max-w-4xl">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Discover Mizaj: Understanding Your Temperament — The First Step to True Balance
          </h1>
        </div>

        {/* Intro */}
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg mb-12">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="md:w-1/2">
                <img
                  src="/lovable-uploads/79db05d1-52d3-4cb1-8a5d-a2808684b161.png"
                  alt="Mizaj Assessment - Find Which One Are You"
                  className="rounded-lg shadow-lg w-full h-auto object-cover"
                />
              </div>
              <div className="md:w-1/2">
                <p className="text-lg text-emerald-800 leading-relaxed font-medium">
                  Everyone has a Mizaj — male or female. It shapes your energy, health tendencies, and daily rhythms. Discovering yours is the first step toward your holistic self. In Unani medicine, understanding your mizaj — your individual temperament — allows us to design wellness care that is precise, personal, and deeply in tune with your unique constitution.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* What is Mizaj */}
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg mb-12">
          <CardContent className="p-8">
            <h2 className="text-3xl font-bold text-foreground mb-6">What is Mizaj?</h2>
            <p className="text-lg text-emerald-800 leading-relaxed font-medium">
              Mizaj is the natural balance of qualities within you — hot, cold, moist, and dry. This balance shapes how your body responds to food, stress, activity, sleep, and overall health patterns. When your mizaj is in harmony, your body functions optimally. When it's disturbed, it can affect your energy levels, digestion, immunity, and general well-being — regardless of gender.
            </p>
          </CardContent>
        </Card>

        {/* Why We Begin With Mizaj */}
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg mb-12">
          <CardContent className="p-8">
            <h2 className="text-3xl font-bold text-foreground mb-6">Why We Begin With Mizaj</h2>
            <p className="text-lg text-emerald-800 leading-relaxed font-medium mb-6">
              Most health advice takes a one-size-fits-all approach. But in Unani medicine, mizaj is the foundation — without knowing it, you're navigating your health without a compass.
            </p>
            <p className="text-lg text-emerald-800 leading-relaxed font-medium mb-6">
              By starting with your mizaj, we can:
            </p>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl mb-3">🎯</div>
                <h3 className="font-semibold text-foreground mb-2">Identify Imbalances</h3>
                <p className="text-sm text-emerald-700 font-medium">that may be affecting your overall health and vitality</p>
              </div>
              <div className="text-center">
                <div className="text-3xl mb-3">🌱</div>
                <h3 className="font-semibold text-foreground mb-2">Recommend Care</h3>
                <p className="text-sm text-emerald-700 font-medium">diet, lifestyle, and wellness practices that truly work for your constitution</p>
              </div>
              <div className="text-center">
                <div className="text-3xl mb-3">🛡️</div>
                <h3 className="font-semibold text-foreground mb-2">Prevent Issues</h3>
                <p className="text-sm text-emerald-700 font-medium">unnecessary or ineffective health interventions</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Your First Step */}
        <Card className="bg-gradient-to-r from-primary/10 to-secondary/10 border-0 shadow-lg mb-12">
          <CardContent className="p-8">
            <h2 className="text-3xl font-bold text-foreground mb-6 text-center">Your First Step — The Mizaj Assessment</h2>
            <p className="text-lg text-emerald-800 leading-relaxed font-medium mb-6 text-center">
              In your primary consultation, you'll take a mizaj assessment for just ₹49. This is more than a questionnaire — it's the beginning of your personalized wellness roadmap.
            </p>
            
            <div className="bg-white/60 rounded-lg p-6 mb-6">
              <h3 className="text-xl font-semibold text-foreground mb-4">You'll discover:</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <span className="text-primary text-lg">✓</span>
                  <span className="text-emerald-800 font-medium">Your mizaj type and what it means for your overall health</span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-primary text-lg">✓</span>
                  <span className="text-emerald-800 font-medium">How your temperament influences your energy patterns and health tendencies</span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-primary text-lg">✓</span>
                  <span className="text-emerald-800 font-medium">Practical, personalized wellness suggestions based on your unique mizaj</span>
                </div>
              </div>
            </div>

            <div className="text-center">
              <Button 
                size="lg" 
                onClick={onScheduleConsultation}
                className="text-black font-semibold"
              >
                Book Your Mizaj Assessment for ₹49 →
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Why Act Now */}
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg mb-12">
          <CardContent className="p-8">
            <h2 className="text-2xl font-bold text-foreground mb-4 text-center">Why Act Now</h2>
            <p className="text-lg text-emerald-800 leading-relaxed font-medium text-center">
              Your wellness journey deserves clarity from the start. Knowing your mizaj isn't just about diagnosis — it's about understanding your body's natural design so every step forward is intentional and effective.
            </p>
          </CardContent>
        </Card>

        {/* Closing Note */}
        <Card className="bg-gradient-to-r from-primary/20 to-secondary/20 border-0 shadow-lg">
          <CardContent className="p-8 text-center">
            <h2 className="text-2xl font-bold text-foreground mb-4">Our Promise</h2>
            <p className="text-lg text-emerald-800 font-medium leading-relaxed">
              Our approach is simple: understand first, treat wisely, and support continuously. By beginning with mizaj, we lay the strongest foundation for restoring your natural balance and achieving your wellness goals — naturally and effectively.
            </p>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default Approach;
