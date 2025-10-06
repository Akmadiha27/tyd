
// Import medical condition icons
import pcosIcon from "@/assets/pcos-icon.jpg";
import fibroidIcon from "@/assets/fibroid-icon.jpg";
import endometriosisIcon from "@/assets/endometriosis-icon.jpg";
import tubalBlockageIcon from "@/assets/tubal-blockage-icon.jpg";
import pidIcon from "@/assets/pid-icon.jpg";
import adhesionsIcon from "@/assets/adhesions-icon.jpg";
import torchIcon from "@/assets/torch-icon.jpg";
import cervicitisIcon from "@/assets/cervicitis-icon.jpg";
import vaginitisIcon from "@/assets/vaginitis-icon.jpg";
import FadeInSection from "@/components/FadeInSection";
import AboutShowcase from "@/components/sections/AboutShowcase";

const Introduction = () => {
  return (
    <section id="about" className="py-12 md:py-16 lg:py-24 bg-white/10 backdrop-blur-sm">
      <div className="container mx-auto px-4 md:px-6 space-y-12 md:space-y-16">
        {/* Welcome to Unaniverse Section */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 md:gap-8 lg:gap-12 items-center">
          <FadeInSection direction="left" delay={0.2} className="lg:col-span-2 flex justify-center order-1 lg:order-1">
            <img
              src="/lovable-uploads/about-us-new-image.png"
              alt="Dr. Atqia Asnah - Unani Physician and Healthcare Consultant"
              className="rounded-lg shadow-lg w-full max-w-[240px] sm:max-w-[280px] md:max-w-[320px] lg:max-w-[360px] h-auto object-cover"
            />
          </FadeInSection>
          <FadeInSection direction="right" delay={0.4} className="lg:col-span-3 order-2 lg:order-2 text-center lg:text-left">
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-6 shadow-sm border border-white/30">
              <h2 className="text-2xl sm:text-3xl font-bold text-black mb-2">Welcome to Unaniverse</h2>
              <h3 className="text-lg sm:text-xl font-semibold text-black mb-4">About us</h3>
              <div className="space-y-3 md:space-y-4 text-black text-sm sm:text-base leading-relaxed">
                <p>
                  Unaniverse was founded by <strong>Dr. Atqia Asnah</strong>, a passionate Unani physician, researcher, and healthcare innovator dedicated to empowering women on their fertility journeys. Dr. Asnah serves as the Founder & CEO of Unaniverse while also holding positions as an Assistant Professor and Medical Officer at the Government Unani Medical College.
                </p>
                <p>
                  With a <strong>Bachelor of Unani Medicine and Surgery (B.U.M.S)</strong> and a <strong>Doctor of Medicine (M.D)</strong> in <strong>General Medicine</strong>, Dr. Asnah brings a strong academic foundation alongside years of clinical experience. Her expertise extends beyond patient care — she is also a formulation scientist and healthcare advocate, actively involved in research to advance Unani medicine.
                </p>
                <p>
                  Having witnessed the transformative power of Unani medicine in addressing root causes and restoring health, Dr. Asnah created Unaniverse to provide a cohesive solution to the multiple challenges faced by couples on their path to conception.
                </p>
                <p>
                  At Unaniverse, her mission is clear: to combine traditional Unani wisdom with modern insights, offering compassionate, effective, and sustainable fertility care.
                </p>
              </div>
            </div>
          </FadeInSection>
        </div>

        <AboutShowcase />
        
        {/* Three Column Layout: Mission, Expertise, Approach */}
        {/* Three Column Layout removed as requested */}
      </div>
    </section>
  );
};

export default Introduction;
