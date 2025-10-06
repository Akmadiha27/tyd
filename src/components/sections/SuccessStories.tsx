
import FadeInSection from "@/components/FadeInSection";

const SuccessStories = () => (
  <section className="py-20 bg-gradient-to-br from-background/60 to-background/40 backdrop-blur-sm">
    <div className="container mx-auto px-4 md:px-6">
      <div className="text-center mb-16">
        <h2 className="text-4xl font-bold text-foreground mb-4">
          Success Stories
        </h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Real journeys of hope, healing, and the miracle of natural conception through Unani medicine
        </p>
      </div>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {/* Success Story 1 */}
        <div className="bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-105 p-6">
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-full flex items-center justify-center">
              <span className="text-2xl">🌟</span>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-foreground">Sarah's Journey</h3>
              <p className="text-sm text-muted-foreground">PCOS to Pregnancy</p>
            </div>
          </div>
          <p className="text-muted-foreground mb-4">
            "After 3 years of struggling with PCOS, Unani medicine helped regulate my cycles naturally. I conceived within 8 months of treatment."
          </p>
          <div className="text-primary font-medium text-sm">
            Read Full Story →
          </div>
        </div>

        {/* Success Story 2 */}
        <div className="bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-105 p-6">
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-secondary/20 to-primary/20 rounded-full flex items-center justify-center">
              <span className="text-2xl">💝</span>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-foreground">Amira's Miracle</h3>
              <p className="text-sm text-muted-foreground">Endometriosis Recovery</p>
            </div>
          </div>
          <p className="text-muted-foreground mb-4">
            "Severe endometriosis had me believing I'd never be a mother. Dr. Atqia's holistic approach changed everything. Now I have two beautiful children."
          </p>
          <div className="text-primary font-medium text-sm">
            Read Full Story →
          </div>
        </div>

        {/* Success Story 3 */}
        <div className="bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-105 p-6">
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-full flex items-center justify-center">
              <span className="text-2xl">🌸</span>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-foreground">Fatima's Hope</h3>
              <p className="text-sm text-muted-foreground">Tubal Blockage Cleared</p>
            </div>
          </div>
          <p className="text-muted-foreground mb-4">
            "Doctors said IVF was my only option due to blocked tubes. Through Unani treatment, my tubes cleared naturally and I conceived twins!"
          </p>
          <div className="text-primary font-medium text-sm">
            Read Full Story →
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default SuccessStories;
