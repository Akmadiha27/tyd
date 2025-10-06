
import { CalendarPlus, Laptop, MessageSquareHeart } from "lucide-react";

const steps = [
  {
    icon: <CalendarPlus className="h-10 w-10 text-primary" />,
    title: "1. Schedule Consultation",
    description: "Book a teleconsultation session at a time that works for you through our simple online scheduler."
  },
  {
    icon: <Laptop className="h-10 w-10 text-primary" />,
    title: "2. Secure Online Session",
    description: "Connect with Dr. Atqia Asnah for a private and secure video consultation from the comfort of your home."
  },
  {
    icon: <MessageSquareHeart className="h-10 w-10 text-primary" />,
    title: "3. Personalized Guidance",
    description: "Receive personalized advice, support, and a Unani-based plan tailored to your unique fertility needs."
  }
];

const HowItWorks = () => {
  return (
    <section id="process" className="py-16 md:py-24 bg-white">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800">How It Works</h2>
          <p className="text-gray-600 mt-2">Our simple and supportive teleconsultation process.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8 text-center">
          {steps.map((step, index) => (
            <div key={index} className="flex flex-col items-center p-4">
              <div className="bg-primary/20 rounded-full p-4 mb-4">
                {step.icon}
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">{step.title}</h3>
              <p className="text-gray-600">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
