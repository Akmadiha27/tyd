
import { Card, CardContent } from "@/components/ui/card";
import { Star } from "lucide-react";
import FadeInSection from "@/components/FadeInSection";

const testimonials = [
  {
    quote: "Unaniverse and Dr. Atqia's guidance were a true blessing. We conceived naturally after months of trying. The Unani approach is gentle and effective.",
    author: "Aisha & Khalid",
    rating: 5
  },
  {
    quote: "I was hesitant about teleconsultation, but it was so convenient and personal. Dr. Atqia is incredibly knowledgeable and supportive. Highly recommended!",
    author: "Fatima S.",
    rating: 5
  },
  {
    quote: "The personalized plan made all the difference. Understanding my body through the Mizaj assessment was eye-opening. Thank you, Unaniverse!",
    author: "Zainab R.",
    rating: 5
  }
];

const Testimonials = () => {
  return (
    <section id="testimonials" className="py-12 md:py-16 lg:py-24 bg-white/10 backdrop-blur-sm">
      <div className="container mx-auto px-4 md:px-6">
        <FadeInSection direction="down" delay={0.2} className="text-center mb-8 md:mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">Success Stories</h2>
          <p className="text-gray-600 mt-2 text-sm sm:text-base">Hear from those who have nurtured their miracles with us.</p>
        </FadeInSection>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {testimonials.map((testimonial, index) => (
            <FadeInSection 
              key={index} 
              direction="down" 
              delay={0.4 + index * 0.2}
              className="h-full"
            >
              <Card className="bg-white shadow-lg hover:shadow-xl transition-shadow duration-300 h-full">
                <CardContent className="p-4 md:p-6 flex flex-col h-full">
                  <div className="flex mb-3 md:mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 md:h-5 md:w-5 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <p className="text-gray-600 italic mb-4 flex-grow text-sm md:text-base leading-relaxed">"{testimonial.quote}"</p>
                  <p className="font-semibold text-gray-800 text-right text-sm md:text-base">- {testimonial.author}</p>
                </CardContent>
              </Card>
            </FadeInSection>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
