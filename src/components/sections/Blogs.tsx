
import FadeInSection from "@/components/FadeInSection";

const Blogs = () => (
  <section className="py-20 bg-gradient-to-br from-background/60 to-background/40 backdrop-blur-sm">
    <div className="container mx-auto px-4 md:px-6">
      <div className="text-center mb-16">
        <h2 className="text-4xl font-bold text-foreground mb-4">
          Women Health Insights
        </h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Discover expert advice, tips, and knowledge about fertility, wellness, and Unani medicine
        </p>
      </div>
      
      <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {/* Blog Card 1 */}
        <div className="bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-105">
          <div className="h-48 bg-gradient-to-br from-primary/20 to-secondary/20"></div>
          <div className="p-6">
            <h3 className="text-xl font-semibold text-foreground mb-3">
              Understanding Your Mizaj
            </h3>
            <p className="text-muted-foreground mb-4">
              Learn how your unique temperament affects your fertility journey and overall health.
            </p>
            <button className="text-primary font-medium hover:text-primary/80 transition-colors">
              Read More →
            </button>
          </div>
        </div>

        {/* Blog Card 2 */}
        <div className="bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-105">
          <div className="h-48 bg-gradient-to-br from-secondary/20 to-primary/20"></div>
          <div className="p-6">
            <h3 className="text-xl font-semibold text-foreground mb-3">
              Natural Fertility Enhancement
            </h3>
            <p className="text-muted-foreground mb-4">
              Explore time-tested Unani remedies and practices for improving reproductive health.
            </p>
            <button className="text-primary font-medium hover:text-primary/80 transition-colors">
              Read More →
            </button>
          </div>
        </div>

        {/* Blog Card 3 */}
        <div className="bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-105">
          <div className="h-48 bg-gradient-to-br from-primary/20 to-secondary/20"></div>
          <div className="p-6">
            <h3 className="text-xl font-semibold text-foreground mb-3">
              Cycle Tracking Insights
            </h3>
            <p className="text-muted-foreground mb-4">
              Master the art of understanding your menstrual cycle for optimal fertility timing.
            </p>
            <button className="text-primary font-medium hover:text-primary/80 transition-colors">
              Read More →
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default Blogs;
