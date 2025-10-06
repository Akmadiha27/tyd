
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface MissionProps {
  onViewSuccessStories: () => void;
}

const Mission = ({ onViewSuccessStories }: MissionProps) => {
  return (
    <section id="mission" className="py-20 bg-gradient-to-br from-background/60 to-background/40 backdrop-blur-sm">
      <div className="container mx-auto px-4 md:px-6 max-w-4xl">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Empowering Women Through the Timeless Wisdom of Unani Medicine and the Power of AI
          </h1>
        </div>

        {/* Opening with Heart */}
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg mb-12">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row items-center gap-8 mb-6">
              <div className="md:w-1/2">
                <img
                  src="/lovable-uploads/46edb45a-951b-439c-afda-9ce40f10fc89.png"
                  alt="Our Mission - Empowering Women's Fertility Journey"
                  className="rounded-lg shadow-lg w-full h-auto object-cover"
                />
              </div>
              <div className="md:w-1/2">
                <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                  At the heart of our work lies a belief — every woman deserves to understand her body, nurture her fertility, and walk her journey with confidence. We exist to bridge the ancient, healing wisdom of Unani medicine with the modern tools women need today, creating a platform where heritage and innovation work hand in hand.
                </p>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Our mission is to empower women worldwide with compassionate consultation, evidence-informed traditional care, and guidance to restore harmony in body and mind. Fertility is not just about conception — it is about balance, vitality, and wholeness.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Why We Do What We Do */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-8 text-center">Why We Do What We Do</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="text-4xl mb-4">🌿</div>
                <h3 className="text-xl font-semibold text-foreground mb-3">Wisdom that Lasts</h3>
                <p className="text-muted-foreground">
                  Unani medicine has supported women's reproductive health for centuries, focusing on restoring mizaj (temperament) to bring the body into harmony.
                </p>
              </CardContent>
            </Card>
            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="text-4xl mb-4">💚</div>
                <h3 className="text-xl font-semibold text-foreground mb-3">Care That Sees You Fully</h3>
                <p className="text-muted-foreground">
                  We look beyond symptoms to understand your unique constitution, lifestyle, and needs.
                </p>
              </CardContent>
            </Card>
            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="text-4xl mb-4">✨</div>
                <h3 className="text-xl font-semibold text-foreground mb-3">Empowerment Through Knowledge</h3>
                <p className="text-muted-foreground">
                  When you understand your cycle, you take back control over your health and fertility journey.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Bringing Ancient Wisdom into Digital Age */}
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg mb-12">
          <CardContent className="p-8">
            <h2 className="text-3xl font-bold text-foreground mb-6">Bringing Ancient Wisdom into the Digital Age</h2>
            <p className="text-lg text-muted-foreground leading-relaxed mb-6">
              While Unani medicine offers timeless principles, we believe in making them accessible and actionable for women everywhere. That's why we've integrated AI-enabled trackers into our platform — blending deep traditional insight with the precision of modern technology.
            </p>
            
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-foreground">Our AI-Enabled Tools:</h3>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="flex items-start gap-3">
                  <span className="text-primary text-xl">📅</span>
                  <div>
                    <h4 className="font-semibold text-foreground">Fertile Phase Tracker</h4>
                    <p className="text-sm text-muted-foreground">Accurately identifies your most fertile days, blending traditional cycle signs with advanced algorithms.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-primary text-xl">🔍</span>
                  <div>
                    <h4 className="font-semibold text-foreground">Ovulation Symptom Tracker</h4>
                    <p className="text-sm text-muted-foreground">Detects subtle changes in your body to reveal ovulation patterns unique to you.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-primary text-xl">🌙</span>
                  <div>
                    <h4 className="font-semibold text-foreground">Phase-Based Cycle Care</h4>
                    <p className="text-sm text-muted-foreground">Delivers nutrition, lifestyle, and wellness tips tailored to your cycle phase and your mizaj.</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Why This Matters */}
        <Card className="bg-gradient-to-r from-primary/10 to-secondary/10 border-0 shadow-lg mb-12">
          <CardContent className="p-8 text-center">
            <h2 className="text-2xl font-bold text-foreground mb-4">Why This Matters</h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              When modern tracking meets the Unani way of healing, the result is more than data — it's clarity, confidence, and control over your fertility journey. Whether you're taking your first step or have been searching for answers for years, this platform puts ancient healing and smart technology in your hands.
            </p>
          </CardContent>
        </Card>

        {/* Core Values */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-8 text-center">Our Core Values</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex items-center gap-4">
              <span className="text-3xl">🤝</span>
              <div>
                <h3 className="text-lg font-semibold text-foreground">Empathy</h3>
                <p className="text-muted-foreground">Listening deeply, without judgment.</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-3xl">⚖️</span>
              <div>
                <h3 className="text-lg font-semibold text-foreground">Balance</h3>
                <p className="text-muted-foreground">Guiding you toward harmony in all aspects of life.</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-3xl">🌟</span>
              <div>
                <h3 className="text-lg font-semibold text-foreground">Hope</h3>
                <p className="text-muted-foreground">Believing in possibilities, even when the path feels long.</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-3xl">🛡️</span>
              <div>
                <h3 className="text-lg font-semibold text-foreground">Trust</h3>
                <p className="text-muted-foreground">Offering safe, respectful, and transparent guidance.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Mission in Action */}
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg mb-12">
          <CardContent className="p-8 text-center">
            <h2 className="text-2xl font-bold text-foreground mb-4">Our Mission in Action</h2>
            <p className="text-lg text-muted-foreground leading-relaxed mb-6">
              From restoring cycles to supporting natural conception, our mission has touched lives across the globe. These stories of transformation are proof that ancient wisdom and modern tools can work in harmony to create real change.
            </p>
            <Button 
              size="lg" 
              onClick={onViewSuccessStories}
              className="text-black font-semibold"
            >
              See Success Stories →
            </Button>
          </CardContent>
        </Card>

        {/* Closing Note */}
        <Card className="bg-gradient-to-r from-primary/20 to-secondary/20 border-0 shadow-lg">
          <CardContent className="p-8 text-center">
            <p className="text-lg text-foreground leading-relaxed">
              We are here to guide you with compassion, clarity, and the timeless strength of Unani medicine — now empowered by AI technology, so that wherever you are in the world, your fertility journey is supported every step of the way.
            </p>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default Mission;
