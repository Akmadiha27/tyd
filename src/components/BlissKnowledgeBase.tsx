import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Heart, Users, Brain, Leaf } from "lucide-react";

const BlissKnowledgeBase = () => {
  const topics = [
    {
      category: "Fertility Basics",
      icon: <Heart className="h-5 w-5" />,
      questions: [
        {
          q: "What is the best age for conception?",
          a: "While fertility naturally declines with age, the 'best' age varies for each individual. Generally, fertility is highest in the 20s and early 30s. However, many women conceive successfully in their late 30s and 40s. Focus on overall health, stress management, and proper nutrition regardless of age."
        },
        {
          q: "How long should we try before seeking help?",
          a: "Generally, if you're under 35, try for 12 months. If you're 35 or older, seek guidance after 6 months. However, if you have irregular cycles, known health conditions, or concerns, consult earlier. Our Unani approach can support fertility naturally alongside conventional care."
        },
        {
          q: "What are signs of ovulation?",
          a: "Key signs include: changes in cervical mucus (clear, stretchy), slight temperature rise, mild pelvic pain (mittelschmerz), increased libido, and breast tenderness. Our cycle tracking tools help identify your unique patterns."
        }
      ]
    },
    {
      category: "Unani Medicine & Mizaj",
      icon: <Brain className="h-5 w-5" />,
      questions: [
        {
          q: "What is Mizaj assessment?",
          a: "Mizaj is your unique temperament in Unani medicine - your body's natural constitution. It determines how you respond to foods, treatments, and lifestyle factors. Understanding your Mizaj helps create personalized fertility treatments that work specifically for your body type."
        },
        {
          q: "How does Unani medicine support fertility?",
          a: "Unani medicine takes a holistic approach, balancing your body's humors (Akhlat) and temperament. It uses natural herbs, dietary modifications, lifestyle changes, and stress management to optimize reproductive health and create ideal conditions for conception."
        },
        {
          q: "Is Unani treatment safe during conception attempts?",
          a: "Yes, when prescribed by qualified practitioners like Dr. Atqia Asnah. Unani treatments use natural methods and are designed to support your body's natural processes. All treatments are carefully selected based on your individual Mizaj and health status."
        }
      ]
    },
    {
      category: "PCOS & Hormonal Health",
      icon: <Users className="h-5 w-5" />,
      questions: [
        {
          q: "Can Unani medicine help with PCOS?",
          a: "Yes! Unani medicine offers excellent support for PCOS through dietary modifications, herbal treatments, and lifestyle changes. The approach focuses on reducing inflammation, balancing hormones, and improving insulin sensitivity naturally."
        },
        {
          q: "What lifestyle changes help with PCOS?",
          a: "Key changes include: anti-inflammatory diet, regular exercise, stress management, adequate sleep, weight management, and avoiding processed foods. Specific recommendations depend on your individual Mizaj assessment."
        },
        {
          q: "How long does treatment take to show results?",
          a: "Individual responses vary, but many women see improvements in 3-6 months with consistent treatment. Cycle regularity often improves first, followed by other symptoms. Patience and consistency are key to success."
        }
      ]
    },
    {
      category: "Lifestyle & Nutrition",
      icon: <Leaf className="h-5 w-5" />,
      questions: [
        {
          q: "What foods support fertility?",
          a: "Focus on whole foods: leafy greens, healthy fats (avocado, nuts), lean proteins, complex carbohydrates, and antioxidant-rich fruits. In Unani medicine, food choices are personalized based on your Mizaj for optimal benefits."
        },
        {
          q: "How does stress affect fertility?",
          a: "Chronic stress can disrupt hormonal balance, affecting ovulation and menstrual cycles. It can also impact sleep, eating habits, and overall health. Our holistic approach includes stress management through meditation, yoga, and natural remedies."
        },
        {
          q: "Should I take supplements?",
          a: "Basic supplements like folic acid, vitamin D, and omega-3s are generally beneficial. However, needs vary based on individual health status and Mizaj. A personalized assessment helps determine exactly what your body needs for optimal fertility."
        }
      ]
    }
  ];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold mb-2">Bliss Knowledge Base</h3>
        <p className="text-muted-foreground">
          Comprehensive answers to common fertility and women's health questions
        </p>
      </div>

      <div className="grid gap-6">
        {topics.map((topic, index) => (
          <Card key={index} className="border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10 text-primary">
                  {topic.icon}
                </div>
                <span>{topic.category}</span>
                <Badge variant="secondary">{topic.questions.length} topics</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                {topic.questions.map((qa, qaIndex) => (
                  <AccordionItem key={qaIndex} value={`${index}-${qaIndex}`}>
                    <AccordionTrigger className="text-left hover:no-underline">
                      <span className="text-sm font-medium">{qa.q}</span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {qa.a}
                      </p>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-gradient-to-r from-primary/5 to-secondary/5 border-primary/20">
        <CardContent className="p-6 text-center">
          <h4 className="font-semibold text-lg mb-2">Need Personalized Guidance?</h4>
          <p className="text-muted-foreground mb-4">
            While this knowledge base provides general information, every woman's fertility journey is unique. 
            For personalized advice based on your individual Mizaj and health status, book a consultation with Dr. Atqia Asnah.
          </p>
          <Badge variant="outline" className="bg-primary/10">
            Remember: This information is educational and not a substitute for professional medical advice
          </Badge>
        </CardContent>
      </Card>
    </div>
  );
};

export default BlissKnowledgeBase;