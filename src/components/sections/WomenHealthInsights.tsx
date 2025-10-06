
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface WomenHealthInsightsProps {
  onScheduleConsultation: () => void;
}

const WomenHealthInsights = ({ onScheduleConsultation }: WomenHealthInsightsProps) => {
  const [activeTab, setActiveTab] = useState("pcos");

  const healthConditions = [
    {
      id: "pcos",
      title: "PCOS",
      image: "/lovable-uploads/0f658f22-67d6-4a40-8c85-6568618a2686.png",
      fullTitle: "PCOS: Understanding Your Body, One Step at a Time",
      content: {
        intro: "If you've been diagnosed with PCOS, know that you're not alone. This condition affects millions of women worldwide, and while it can feel overwhelming at first, understanding PCOS is your first step toward managing it effectively.",
        what: "PCOS (Polycystic Ovary Syndrome) is a hormonal condition that affects how your ovaries work. Despite its name, not all women with PCOS have cysts on their ovaries. It's primarily about hormone imbalances that can affect your periods, fertility, and overall health.",
        symptoms: [
          "Irregular or missed periods",
          "Difficulty getting pregnant",
          "Excessive hair growth on face or body",
          "Weight gain or difficulty losing weight",
          "Thinning hair or hair loss",
          "Acne or oily skin"
        ],
        causes: "PCOS is often linked to insulin resistance, genetics, and inflammation. While we can't change our genes, we can absolutely work with our bodies to feel better.",
        diagnosis: "Your doctor will typically do blood tests to check hormone levels, an ultrasound to look at your ovaries, and discuss your symptoms and menstrual history.",
        treatment: "Unani medicine approaches PCOS through mizaj (temperament) correction and natural therapies. Herbal formulations help balance hormones naturally, dietary modifications based on your mizaj type support metabolism, and specific Unani treatments address insulin resistance. Cupping therapy (Hijama) and herbal decoctions are used to restore ovarian function and regulate cycles naturally.",
        selfCare: "Remember: small, consistent changes make the biggest difference. Celebrate every positive step you take for your health.",
        hope: "PCOS is absolutely manageable. With the right support and treatment plan, many women with PCOS live healthy, fulfilling lives and successfully conceive when they're ready."
      }
    },
    {
      id: "endometriosis",
      title: "Endometriosis",
      image: "/lovable-uploads/e72384e4-8070-4891-af8d-203b2fcb24f3.png",
      fullTitle: "Endometriosis: Finding Relief and Regaining Comfort",
      content: {
        intro: "Living with endometriosis can feel isolating and painful, but you're not facing this alone. Understanding your condition is the first step toward finding relief and reclaiming your comfort.",
        what: "Endometriosis occurs when tissue similar to the lining of your uterus grows outside the uterus. This tissue still acts like it would inside your uterus – thickening, breaking down, and bleeding with each menstrual cycle, but with nowhere to go.",
        symptoms: [
          "Severe menstrual cramps that worsen over time",
          "Pain during or after intercourse",
          "Heavy menstrual bleeding",
          "Pain with bowel movements or urination",
          "Fatigue and lower back pain",
          "Difficulty getting pregnant"
        ],
        causes: "The exact cause isn't fully understood, but factors like genetics, immune system issues, and hormonal influences may play a role. What matters most is that it's not your fault.",
        diagnosis: "Diagnosis often involves pelvic exams, imaging tests like ultrasounds or MRIs, and sometimes a laparoscopy (a minor surgical procedure) to get a definitive diagnosis.",
        treatment: "Unani medicine treats endometriosis by correcting mizaj imbalances and reducing inflammation naturally. Herbal medicines help reduce pain and inflammation naturally. Cupping therapy (Hijama) improves blood circulation, while specific dietary recommendations based on temperament help balance hormones. Unani formulations work to dissolve excessive tissue growth naturally without side effects.",
        selfCare: "Heat therapy, gentle yoga, and mindfulness practices can be wonderful additions to your pain management toolkit.",
        hope: "While endometriosis is a chronic condition, many women find significant relief with proper treatment. You deserve to live without constant pain, and help is available."
      }
    },
    {
      id: "torch",
      title: "TORCH",
      image: "/lovable-uploads/173ad1c1-917d-416c-ac19-f8cca2e3c281.png",
      fullTitle: "TORCH Infections in Pregnancy: What You Should Know",
      content: {
        intro: "Learning about TORCH infections during pregnancy might feel scary, but knowledge is power. Understanding these infections helps you take the right steps to protect both you and your baby.",
        what: "TORCH is an acronym for a group of infections that can be passed from mother to baby during pregnancy: Toxoplasmosis, Other infections, Rubella, Cytomegalovirus, and Herpes simplex virus.",
        symptoms: [
          "Often no symptoms in the mother",
          "Flu-like symptoms in some cases",
          "Fever and fatigue",
          "Swollen lymph nodes",
          "Skin rashes (in some infections)",
          "Cold sores (herpes simplex)"
        ],
        causes: "These infections can be acquired through various routes - from contaminated food, contact with infected individuals, or reactivation of dormant viruses in your body.",
        diagnosis: "Your healthcare provider can test for TORCH infections through blood tests, usually done as part of routine prenatal screening or if symptoms develop.",
        treatment: "Unani medicine focuses on strengthening immunity and detoxification to prevent and manage TORCH infections. Herbal immunomodulators boost natural immunity safely. Mizaj-based dietary guidelines help optimize maternal health, while safe herbal formulations support both mother and baby. Unani treatments work to purify blood and enhance the body's natural defense mechanisms.",
        selfCare: "Focus on good hygiene practices, eat well-cooked foods, and don't hesitate to ask your healthcare provider about any concerns.",
        hope: "Most women have healthy pregnancies even when TORCH infections are detected. Early detection and proper care make all the difference."
      }
    },
    {
      id: "pid",
      title: "PID",
      image: "/lovable-uploads/4bea4b2e-a33d-49c4-a2be-c3b94d35bb10.png",
      fullTitle: "Pelvic Inflammatory Disease: Caring for Your Health",
      content: {
        intro: "Receiving a PID diagnosis can be concerning, but with proper treatment and care, you can protect your reproductive health and prevent complications.",
        what: "Pelvic Inflammatory Disease (PID) is an infection of the female reproductive organs, including the uterus, fallopian tubes, and ovaries. It's usually caused by bacteria that travel from the vagina or cervix into the upper reproductive tract.",
        symptoms: [
          "Pelvic or lower abdominal pain",
          "Unusual vaginal discharge",
          "Painful urination",
          "Irregular menstrual bleeding",
          "Fever and chills",
          "Pain during intercourse"
        ],
        causes: "PID is most commonly caused by sexually transmitted infections like chlamydia and gonorrhea, but can also result from bacteria that normally live in the vagina.",
        diagnosis: "Your doctor will perform a pelvic exam, may take samples for testing, and might recommend ultrasound or other imaging tests to assess the extent of infection.",
        treatment: "Unani medicine treats PID through detoxification and anti-inflammatory herbal therapies. Natural herbal formulations help eliminate infection safely. Cupping therapy (Hijama) removes toxins and improves circulation to reproductive organs. Mizaj-based treatments restore the natural balance, while herbal douches and oral formulations work together to heal inflammation safely.",
        selfCare: "Rest, stay hydrated, and avoid douching or using tampons until your doctor says it's safe. Take all prescribed medications as directed.",
        hope: "PID is very treatable when caught early. With prompt treatment, most women recover completely and go on to have healthy reproductive lives."
      }
    },
    {
      id: "fibroids",
      title: "Fibroids",
      image: "/lovable-uploads/f26a1916-ce22-47a8-8139-8515d0eb996b.png",
      fullTitle: "Fibroids: Gentle Guidance for a Healthier You",
      content: {
        intro: "Discovering you have fibroids might feel overwhelming, but these common growths are usually benign and manageable. You have options, and there's hope for relief.",
        what: "Fibroids are non-cancerous growths that develop in or around the uterus. They're made of muscle and fibrous tissue and can vary greatly in size – from tiny seedlings to large masses that can enlarge the uterus.",
        symptoms: [
          "Heavy or prolonged menstrual periods",
          "Pelvic pressure or pain",
          "Frequent urination",
          "Difficulty emptying the bladder",
          "Constipation",
          "Backache or leg pains"
        ],
        causes: "The exact cause is unknown, but hormones (especially estrogen and progesterone) and genetics play important roles. They're incredibly common - many women have them without even knowing.",
        diagnosis: "Fibroids are typically found during routine pelvic exams and confirmed with ultrasound, MRI, or other imaging tests. Sometimes they're discovered during other procedures.",
        treatment: "Unani medicine dissolves fibroids naturally through herbal formulations and mizaj correction. Natural herbal medicines help shrink fibroids by balancing estrogen levels naturally. Cupping therapy improves blood flow to reduce fibroid growth, while dietary modifications based on temperament support hormonal balance. This gentle approach avoids surgical intervention in many cases.",
        selfCare: "Maintaining a healthy diet, regular exercise, and stress management can help manage symptoms. Heat therapy can also provide comfort during painful periods.",
        hope: "Many women with fibroids live symptom-free lives. Even when treatment is needed, there are excellent options available to help you feel your best."
      }
    },
    {
      id: "tubal",
      title: "Tubal Issues",
      image: "/lovable-uploads/bb0d72d9-8e01-4484-8579-7dfbf7f647e4.png",
      fullTitle: "Tubal Blockages & Adhesions: Opening the Path to Hope",
      content: {
        intro: "Learning about tubal blockages or adhesions on your fertility journey can feel disheartening, but there are many paths to parenthood. Understanding your options is the first step toward hope.",
        what: "Tubal blockages occur when the fallopian tubes are partially or completely blocked, preventing the egg and sperm from meeting. Adhesions are bands of scar tissue that can affect the tubes and surrounding organs, sometimes causing them to stick together.",
        symptoms: [
          "Often no obvious symptoms",
          "Difficulty getting pregnant",
          "Regular menstrual cycles (usually normal)",
          "Sometimes pelvic pain",
          "History of pelvic infections",
          "Previous abdominal or pelvic surgery"
        ],
        causes: "These conditions can result from previous infections, endometriosis, surgery, or sometimes develop without any clear cause. It's important to know this isn't something you caused.",
        diagnosis: "Special X-ray tests (HSG), ultrasounds, or laparoscopy can help your doctor see the tubes and identify any blockages or adhesions.",
        treatment: "Unani medicine opens blocked tubes naturally through herbal treatments and therapy. Natural herbal formulations help dissolve blockages and adhesions safely. Steam therapy (Bukharat) with specific herbs opens tubes gently, while cupping therapy improves blood circulation. This natural approach has helped many women conceive without invasive procedures.",
        selfCare: "Focus on overall health with good nutrition, regular exercise, and stress management. Consider counseling or support groups if the emotional burden feels heavy.",
        hope: "Many women with tubal issues go on to have successful pregnancies. Modern fertility treatments offer excellent options, and your fertility specialist can help find the best path for you."
      }
    },
    {
      id: "cervicitis",
      title: "Cervicitis",
      image: "/lovable-uploads/f40601a7-f7b3-4d9f-8bf4-4cf95238edae.png",
      fullTitle: "Cervicitis: Simple Answers for a Sensitive Topic",
      content: {
        intro: "Being told you have cervicitis can be worrying, but this common condition is usually very treatable. Let's break down what it means and how you can feel better soon.",
        what: "Cervicitis is inflammation of the cervix – the narrow passage between your uterus and vagina. It can be caused by infections, allergies, or irritation, and while uncomfortable, it's typically not serious when treated properly.",
        symptoms: [
          "Unusual vaginal discharge",
          "Bleeding between periods or after sex",
          "Painful urination",
          "Pelvic pain or pressure",
          "Pain during intercourse",
          "Sometimes no symptoms at all"
        ],
        causes: "Cervicitis can be caused by sexually transmitted infections, bacterial overgrowth, allergic reactions to products like douches or spermicides, or sometimes hormonal changes.",
        diagnosis: "Your healthcare provider will perform a pelvic exam and may take samples to test for infections or other causes of inflammation.",
        treatment: "Unani medicine treats cervicitis through anti-inflammatory and antimicrobial herbal therapies. Natural herbal formulations and local applications of herbal oils reduce inflammation safely. Mizaj-based dietary modifications support healing from within, while herbal douches help cleanse and heal the cervix naturally without harsh chemicals.",
        selfCare: "Avoid douching, use gentle, unscented products, and wear breathable cotton underwear. Complete any prescribed treatments fully.",
        hope: "Cervicitis responds very well to treatment. Most women feel better within days to weeks, and with proper care, recurrence is often preventable."
      }
    },
    {
      id: "vaginitis",
      title: "Vaginitis",
      image: "/lovable-uploads/234d6389-720e-4b70-a9a6-14bc9f59dbe3.png",
      fullTitle: "Vaginitis: Gentle Care for Everyday Comfort",
      content: {
        intro: "Dealing with vaginitis can be uncomfortable and frustrating, but you're not alone. This common condition affects most women at some point, and with the right care, you can find relief quickly.",
        what: "Vaginitis is inflammation of the vagina that can cause discharge, itching, and pain. It's usually caused by a change in the normal balance of vaginal bacteria, yeast infections, or sometimes by irritants or STIs.",
        symptoms: [
          "Vaginal itching or burning",
          "Unusual vaginal discharge",
          "Strong vaginal odor",
          "Pain during urination",
          "Discomfort during intercourse",
          "Light vaginal bleeding or spotting"
        ],
        causes: "Common causes include yeast overgrowth, bacterial imbalances, hormonal changes, certain medications (like antibiotics), or irritants like soaps and douches.",
        diagnosis: "Your healthcare provider will ask about symptoms, perform an exam, and may test vaginal discharge to identify the specific cause.",
        treatment: "Unani medicine restores vaginal health through natural antimicrobial and pH-balancing treatments. Herbal formulations and local applications of medicinal oils restore natural flora safely. Mizaj-based treatments identify and correct underlying imbalances, while herbal steams and natural douches provide gentle, effective relief without disrupting natural bacterial balance.",
        selfCare: "Wear breathable cotton underwear, avoid douching and scented products, and practice good hygiene. Probiotics may help maintain healthy vaginal flora.",
        hope: "Vaginitis is highly treatable and usually resolves quickly with proper care. Once you identify your triggers, prevention becomes much easier."
      }
    }
  ];

  const activeCondition = healthConditions.find(condition => condition.id === activeTab);

  return (
    <section id="expertise" className="py-20 bg-gradient-to-br from-background/60 to-background/40 backdrop-blur-sm">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-foreground mb-4">
            Women Health Insights
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Compassionate guidance and expert knowledge about women's health conditions
          </p>
        </div>
        
        {/* Smaller Tab Navigation */}
        <div className="flex flex-wrap justify-center gap-2 mb-12 max-w-4xl mx-auto">
          {healthConditions.map((condition) => (
            <button
              key={condition.id}
              onClick={() => setActiveTab(condition.id)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === condition.id
                  ? 'bg-primary text-white shadow-md'
                  : 'bg-white/60 text-muted-foreground hover:bg-white/80'
              }`}
            >
              {condition.title}
            </button>
          ))}
        </div>

        {/* Content for Active Tab */}
        {activeCondition && (
          <div className="max-w-4xl mx-auto mb-16">
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader className="text-center">
                <img 
                  src={activeCondition.image} 
                  alt={activeCondition.title}
                  className="w-32 h-32 mx-auto object-cover rounded-lg mb-4"
                />
                <CardTitle className="text-2xl text-foreground mb-2">
                  {activeCondition.fullTitle}
                </CardTitle>
                <CardDescription className="text-lg">
                  {activeCondition.content.intro}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">What is {activeCondition.title}?</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {activeCondition.content.what}
                  </p>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">Common Signs & Symptoms</h3>
                  <ul className="grid md:grid-cols-2 gap-2">
                    {activeCondition.content.symptoms.map((symptom, index) => (
                      <li key={index} className="flex items-start gap-2 text-muted-foreground">
                        <span className="text-primary mt-1">•</span>
                        <span>{symptom}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">Understanding the Causes</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {activeCondition.content.causes}
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">How It's Diagnosed</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {activeCondition.content.diagnosis}
                  </p>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">Treatment & Management</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {activeCondition.content.treatment}
                  </p>
                </div>

                <div className="bg-primary/5 p-4 rounded-lg">
                  <h3 className="text-lg font-semibold text-foreground mb-3">💝 Self-Care Tips</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {activeCondition.content.selfCare}
                  </p>
                </div>

                <div className="bg-green-50 p-4 rounded-lg border-l-4 border-green-400">
                  <h3 className="text-lg font-semibold text-green-800 mb-3">🌟 A Message of Hope</h3>
                  <p className="text-green-700 leading-relaxed">
                    {activeCondition.content.hope}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* CTA Section */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-8 text-center max-w-2xl mx-auto">
          <h3 className="text-2xl font-bold text-foreground mb-4">
            Need Personalized Guidance?
          </h3>
          <p className="text-muted-foreground mb-6">
            Every woman's health journey is unique. Get compassionate, expert guidance tailored specifically for you.
          </p>
          <Button 
            size="lg" 
            onClick={onScheduleConsultation}
            className="text-black font-semibold"
          >
            Book a Consultation
          </Button>
        </div>
      </div>
    </section>
  );
};

export default WomenHealthInsights;
