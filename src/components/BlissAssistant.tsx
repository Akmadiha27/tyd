import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  MessageCircle, 
  Send, 
  Sparkles, 
  Calendar, 
  Heart, 
  Book, 
  X,
  Minimize2,
  Maximize2 
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import blissAvatar from "@/assets/bliss-avatar.jpg";


interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  suggestedActions?: string[];
}

interface BlissAssistantProps {
  isOpen: boolean;
  onToggle: () => void;
  onScheduleConsultation?: () => void;
  onNavigateToTab?: (tab: string) => void;
}

const BlissAssistant = ({ 
  isOpen, 
  onToggle, 
  onScheduleConsultation, 
  onNavigateToTab
}: BlissAssistantProps) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'assistant',
      content: "Hello! I'm Bliss, your AI-powered fertility wellness assistant. I'm here to provide information and consultation advice to support your fertility journey. Please note that I'm not a doctor, but rather a supportive assistant. How can I help you today?",
      timestamp: new Date(),
      suggestedActions: ['Book Consultation', 'Fertility Tips', 'Cycle Tracking', 'Nutrition Advice']
    }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const faqResponses = {
    'fertility': "Fertility is influenced by many factors including age, lifestyle, nutrition, stress levels, and overall health. Natural approaches through Unani medicine focus on balancing your body's temperament (Mizaj) and optimizing reproductive health through personalized treatments.",
    'ovulation': "Ovulation typically occurs around day 14 of a 28-day cycle, but this varies. Signs include changes in cervical mucus, basal body temperature rise, and mittelschmerz (ovulation pain). Our cycle tracking tools can help you identify your fertile window.",
    'pcos': "PCOS (Polycystic Ovary Syndrome) affects hormonal balance and ovulation. Unani medicine offers natural treatments including dietary modifications, herbal remedies, and lifestyle changes to help manage PCOS symptoms and improve fertility.",
    'nutrition': "A fertility-friendly diet includes plenty of whole foods, healthy fats, lean proteins, and antioxidant-rich fruits and vegetables. Avoid processed foods, excess sugar, and maintain a healthy weight. I can provide personalized nutrition guidance based on your Mizaj assessment.",
    'stress': "Stress can significantly impact fertility by affecting hormone levels and ovulation. Practice stress-reduction techniques like meditation, yoga, deep breathing, and ensure adequate sleep. Our holistic approach includes stress management strategies.",
    'consultation': "I'd be happy to help you schedule a consultation with Dr. Atqia Asnah. During your session, you'll receive a comprehensive Mizaj assessment and personalized treatment plan. Would you like me to guide you to our booking system?",
    'mizaj': "Mizaj is your unique temperament or constitution in Unani medicine. It determines how your body responds to treatments, foods, and lifestyle factors. Understanding your Mizaj helps create personalized fertility treatments that work best for your body."
  };

  const generateResponse = (userInput: string): { content: string; suggestedActions?: string[] } => {
    const input = userInput.toLowerCase();
    
    if (input.includes('cycle care') || input.includes('cycle tracking') || input.includes('ovulation tracking')) {
      onNavigateToTab?.('ovulation');
      return {
        content: "I'm directing you to our Cycle Care section where you can track your ovulation and menstrual cycle with our AI-powered tools!",
        suggestedActions: ['Track Cycle', 'Learn About Ovulation', 'Book Consultation']
      };
    }

    if (input.includes('mizaj') || input.includes('temperament') || input.includes('assessment')) {
      onNavigateToTab?.('mizaj');
      return {
        content: "Let me take you to our Mizaj Assessment! This will help determine your unique constitution according to Unani medicine principles.",
        suggestedActions: ['Take Assessment', 'Learn About Mizaj', 'Book Consultation']
      };
    }

    if (input.includes('features') || input.includes('services')) {
      onNavigateToTab?.('features');
      return {
        content: "Here are all our amazing features designed to support your fertility journey naturally!",
        suggestedActions: ['Explore Features', 'Book Consultation', 'Take Assessment']
      };
    }
    
    if (input.includes('book') || input.includes('schedule') || input.includes('appointment') || input.includes('consultation')) {
      return {
        content: "I'd love to help you schedule a consultation with Dr. Atqia Asnah! Our personalized teleconsultations include comprehensive Mizaj assessment and tailored treatment plans. Shall I direct you to our booking system?",
        suggestedActions: ['Book Now', 'Learn About Services', 'View Pricing', 'Ask Questions']
      };
    }

    for (const [key, response] of Object.entries(faqResponses)) {
      if (input.includes(key)) {
        return {
          content: response,
          suggestedActions: ['Book Consultation', 'Learn More', 'Related Topics', 'Ask Another Question']
        };
      }
    }

    if (input.includes('hello') || input.includes('hi')) {
      return {
        content: "Hello! Welcome to Unaniverse! I'm Bliss, your AI fertility assistant. I'm here to support you on your fertility journey with information and guidance. Whether you have questions about natural fertility methods, want to understand your cycle better, or need guidance on Unani treatments, I'm here to help. What would you like to explore today?",
        suggestedActions: ['Fertility Assessment', 'Cycle Questions', 'Nutrition Tips', 'Book Consultation']
      };
    }

    return {
      content: "Thank you for your question! While I can provide general guidance on fertility and women's health, for personalized advice tailored to your unique situation, I recommend booking a consultation with Dr. Atqia Asnah. She can provide a comprehensive Mizaj assessment and create a treatment plan specifically for you. Is there a particular aspect of fertility or women's health you'd like to know more about?",
      suggestedActions: ['Book Consultation', 'Common Questions', 'Fertility Tips', 'Learn About Mizaj']
    };
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    setIsTyping(true);

    setTimeout(() => {
      const response = generateResponse(inputMessage);
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: response.content,
        timestamp: new Date(),
        suggestedActions: response.suggestedActions
      };

      setMessages(prev => [...prev, assistantMessage]);
      setIsTyping(false);
    }, 1500);
  };

  const handleSuggestedAction = (action: string) => {
    if (action === 'Book Now' || action === 'Book Consultation') {
      onScheduleConsultation?.();
      return;
    }
    
    setInputMessage(action);
    handleSendMessage();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={onToggle}
          className="h-14 w-14 rounded-full shadow-lg bg-gradient-to-r from-primary to-secondary hover:shadow-xl transition-all duration-300"
          size="icon"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      </div>
    );
  }

  return (
    <Card className={`fixed bottom-6 right-6 w-96 shadow-2xl z-50 transition-all duration-300 ${isMinimized ? 'h-16' : 'h-[600px]'}`}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-gradient-to-r from-primary/20 to-secondary/20">
        <div className="flex items-center space-x-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={blissAvatar} alt="Bliss AI" />
            <AvatarFallback className="bg-gradient-to-r from-primary to-secondary text-white">
              <Sparkles className="h-5 w-5" />
            </AvatarFallback>
          </Avatar>
          <div>
            <h3 className="font-semibold text-lg">Bliss AI</h3>
            <p className="text-sm text-muted-foreground">Your Fertility Wellness Companion</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMinimized(!isMinimized)}
            className="h-8 w-8"
          >
            {isMinimized ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggle}
            className="h-8 w-8"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      {!isMinimized && (
        <CardContent className="p-0 flex flex-col h-[calc(600px-80px)]">
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg p-3 ${
                      message.type === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                    <p className="text-xs opacity-70 mt-1">
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    
                    {message.suggestedActions && message.type === 'assistant' && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {message.suggestedActions.map((action, index) => (
                          <Badge
                            key={index}
                            variant="outline"
                            className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors text-xs"
                            onClick={() => handleSuggestedAction(action)}
                          >
                            {action === 'Book Consultation' || action === 'Book Now' ? (
                              <Calendar className="h-3 w-3 mr-1" />
                            ) : action.includes('Tips') || action.includes('Nutrition') ? (
                              <Heart className="h-3 w-3 mr-1" />
                            ) : (
                              <Book className="h-3 w-3 mr-1" />
                            )}
                            {action}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-muted rounded-lg p-3 max-w-[80%]">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div ref={messagesEndRef} />
          </ScrollArea>

          <div className="p-4 border-t">
            <div className="flex space-x-2">
              <Input
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me about fertility, health, or book a consultation..."
                className="flex-1"
              />
              <Button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim() || isTyping}
                size="icon"
                className="bg-gradient-to-r from-primary to-secondary hover:opacity-90"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
};

export default BlissAssistant;
