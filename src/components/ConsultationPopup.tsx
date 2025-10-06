
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CAL_BOOKING_URL } from "@/config";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Calendar, CreditCard, Gift, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";


interface ConsultationPopupProps {
  isOpen: boolean;
  onClose: () => void;
  preSelectedPlan?: 'mizaj' | 'discovery' | 'fertility' | 'premium';
}

interface FeatureItem {
  text: string;
  description: string;
}

const ConsultationPopup = ({ isOpen, onClose, preSelectedPlan }: ConsultationPopupProps) => {
  const [step, setStep] = useState<'booking' | 'payment' | 'success'>('booking');
  const [selectedPlan, setSelectedPlan] = useState<'mizaj' | 'discovery' | 'fertility' | 'premium'>(preSelectedPlan || 'discovery');
  const [consultationId, setConsultationId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [hoveredFeature, setHoveredFeature] = useState<string | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Update selected plan when preSelectedPlan prop changes
  useEffect(() => {
    if (preSelectedPlan && isOpen) {
      setSelectedPlan(preSelectedPlan);
    }
  }, [preSelectedPlan, isOpen]);

  // Check for returning from payment
  useEffect(() => {
    const checkPendingPayment = () => {
      const pendingConsultation = localStorage.getItem('pendingConsultation');
      if (pendingConsultation && isOpen) {
        try {
          const consultation = JSON.parse(pendingConsultation);
          const timeDiff = Date.now() - consultation.timestamp;
          
          // If less than 10 minutes have passed, assume payment was successful
          if (timeDiff < 10 * 60 * 1000) {
            setSelectedPlan(consultation.plan);
            localStorage.removeItem('pendingConsultation');
            
            // For mizaj assessment, go directly to mizaj step
          if (consultation.plan === 'mizaj') {
            toast({
              title: "Payment Successful!",
              description: "Redirecting to your Mizaj Assessment...",
            });
            onClose();
            navigate('/discover-mizaj');
            } else {
              setStep('success');
              toast({
                title: "Payment Successful!",
                description: `Your ${plans[consultation.plan as keyof typeof plans].name} has been booked successfully.`,
              });
            }
          }
        } catch (error) {
          console.error('Error parsing pending consultation:', error);
          localStorage.removeItem('pendingConsultation');
        }
      }
    };

    checkPendingPayment();
  }, [isOpen, toast]);

  const plans = {
    mizaj: {
      name: "Mizaj Assessment",
      price: 49,
      duration: "10-15 minutes",
      features: [
        { text: "Quick mizaj (temperament) assessment", description: "Understand your constitutional type based on Unani principles" },
        { text: "Body type & fertility balance analysis", description: "Learn how your temperament affects your fertility" },
        { text: "Awareness & introductory guidance", description: "Basic understanding of your health constitution" }
      ],
      badge: "STARTER PLAN",
      isPrimary: false
    },
    discovery: {
      name: "Discovery Plan",
      price: 199,
      duration: "20-25 minutes",
      features: [
        { text: "Procedure explanation", description: "Detailed explanation of fertility assessment and treatment options" },
        { text: "Basic fertility guidance", description: "Essential fertility advice and lifestyle recommendations" },
        { text: "First-step consultation", description: "Perfect starting point for women exploring fertility care" }
      ],
      badge: "MOST POPULAR",
      isPrimary: true
    },
    fertility: {
      name: "Fertility Plan",
      price: 3899,
      duration: "Comprehensive care",
      features: [
        { text: "AI fertility & ovulation tracker", description: "Advanced tracking tools to monitor your fertility cycle" },
        { text: "Unani fertility treatment", description: "Traditional medicine approach to fertility enhancement" },
        { text: "Phase-based cycle care", description: "Customized care for each phase of your menstrual cycle" },
        { text: "Basic diet guidance", description: "Nutritional recommendations for fertility optimization" }
      ],
      badge: "FULL CARE",
      isPrimary: false
    },
    premium: {
      name: "Premium Plan",
      price: 7999,
      duration: "3 months",
      features: [
        { text: "Weekly WhatsApp tracking", description: "Regular check-ins and progress monitoring via WhatsApp" },
        { text: "Weight, diet & exercise monitoring", description: "Comprehensive lifestyle tracking and guidance" },
        { text: "Unani fertility care", description: "Complete traditional medicine fertility treatment" },
        { text: "Free fertility bundle", description: "Aromatherapy kit + Acne care kit included" }
      ],
      badge: "PREMIUM CARE",
      isPrimary: false
    }
  };

  const handlePaymentProcess = async () => {
    setIsProcessing(true);
    
    try {
      if (!user) {
        toast({
          title: "Authentication Required",
          description: "Please login to proceed with payment.",
          variant: "destructive",
        });
        return;
      }

      const planPrice = plans[selectedPlan].price;
      
      // Create Razorpay order
      console.log('Creating Razorpay order for plan:', selectedPlan, 'amount:', planPrice);
      
      const { data: orderData, error: orderError } = await supabase.functions.invoke(
        'create-razorpay-order',
        {
          body: {
            amount: planPrice,
            currency: 'INR',
            receipt: `consultation_${Date.now()}`,
            notes: {
              plan: selectedPlan,
              user_id: user.id
            }
          }
        }
      );

      console.log('Order creation response:', { orderData, orderError });

      if (orderError) {
        console.error('Supabase function error:', orderError);
        throw new Error(`Function error: ${orderError.message || 'Unknown function error'}`);
      }

      if (!orderData || !orderData.success) {
        console.error('Order creation failed:', orderData);
        throw new Error(orderData?.error || 'Failed to create payment order');
      }

      const { order, key_id } = orderData;

      if (!order?.amount || order.amount <= 0) {
        throw new Error('Invalid order amount returned from Razorpay.');
      }

      // Initialize Razorpay checkout
      const options = {
        key: key_id,
        amount: order.amount,
        currency: order.currency,
        name: 'UNANIVERSE',
        description: `${plans[selectedPlan].name} - ₹${planPrice}`,
        order_id: order.id,
        handler: async function (response: any) {
          // Verify payment
          const { data: verifyData, error: verifyError } = await supabase.functions.invoke(
            'verify-razorpay-payment',
            {
              body: {
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                consultation_data: {
                  plan: selectedPlan,
                  amount: planPrice,
                  user_id: user.id
                }
              }
            }
          );

          if (verifyError || !verifyData.success) {
            toast({
              title: "Payment Verification Failed",
              description: "Payment could not be verified. Please contact support.",
              variant: "destructive",
            });
            return;
          }

          // Payment successful
          if (selectedPlan === 'mizaj') {
            toast({
              title: "Payment Successful!",
              description: "Redirecting to your Mizaj Assessment...",
            });
            // Close popup and redirect to Mizaj Assessment
            onClose();
            setTimeout(() => {
              navigate('/discover-mizaj');
            }, 200);
          } else if (selectedPlan === 'discovery') {
            toast({
              title: "Payment Successful!",
              description: "Redirecting to consultation booking...",
            });
            // Close popup and redirect to consultation page
            onClose();
            setTimeout(() => {
              navigate('/consultation');
              if (CAL_BOOKING_URL) {
                window.open(CAL_BOOKING_URL, '_blank');
              }
            }, 200);
          } else {
            setStep('success');
            toast({
              title: "Payment Successful!",
              description: `Your ${plans[selectedPlan].name} has been booked successfully.`,
            });
          }
        },
        prefill: {
          name: user.user_metadata?.full_name || '',
          email: user.email || '',
          contact: user.user_metadata?.phone || ''
        },
        theme: {
          color: '#0F766E'
        },
        modal: {
          ondismiss: function() {
            setIsProcessing(false);
          }
        }
      };

      // @ts-ignore - Razorpay is loaded via script tag
      const rzp = new window.Razorpay(options);
      
      // Listen for payment failures
      rzp.on('payment.failed', function (response: any) {
        console.log("Payment failed:", response.error);
        const errorMessage = response.error?.description || response.error?.reason || "Payment could not be completed";
        
        toast({
          title: "Payment Failed",
          description: errorMessage,
          variant: "destructive",
        });
        
        setIsProcessing(false);
        
        // Route to failure page with details
        const failureUrl = `/payment-failed?order_id=${order.id}&reason=${encodeURIComponent(errorMessage)}`;
        setTimeout(() => {
          navigate(failureUrl);
        }, 200);
      });
      
      rzp.open();

    } catch (error) {
      console.error('Payment error:', error);
      toast({
        title: "Payment Error",
        description: error instanceof Error ? error.message : "Failed to initiate payment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleMizajComplete = () => {
    onClose();
    navigate('/discover-mizaj');
  };

  const handleClose = () => {
    setStep('booking');
    setSelectedPlan('discovery');
    setConsultationId(null);
    onClose();
  };

  const FeatureList = ({ features, planType }: { features: FeatureItem[], planType: string }) => (
    <ul className="space-y-3 text-sm text-muted-foreground">
      {features.map((feature, index) => (
        <li 
          key={index}
          className="relative cursor-pointer"
          onMouseEnter={() => setHoveredFeature(`${planType}-${index}`)}
          onMouseLeave={() => setHoveredFeature(null)}
        >
          <div className="flex items-start gap-2">
            <span className="text-green-500 mt-0.5">✓</span>
            <span className="flex-1">{feature.text}</span>
          </div>
          
          {/* Hover description */}
          <div className={`absolute top-full left-0 right-0 mt-2 p-3 bg-primary/10 border border-primary/20 rounded-lg shadow-lg backdrop-blur-sm z-10 transition-all duration-500 ease-in-out ${
            hoveredFeature === `${planType}-${index}` 
              ? 'opacity-100 translate-y-0 visible' 
              : 'opacity-0 -translate-y-2 invisible'
          }`}>
            <p className="text-xs text-foreground font-medium">{feature.description}</p>
          </div>
        </li>
      ))}
    </ul>
  );

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl w-[95vw] max-h-[95vh] overflow-y-auto bg-background/95 backdrop-blur-xl border border-border/50 shadow-2xl p-0">
        {/* Custom close button */}
        <button
          onClick={handleClose}
          className="absolute right-4 top-4 z-50 rounded-full p-2 bg-background/80 hover:bg-background transition-colors duration-200 shadow-lg"
        >
          <X className="h-5 w-5" />
        </button>

        {step === 'booking' && (
          <div className="p-4 md:p-8">
            <DialogHeader className="mb-4 md:mb-8">
              <DialogTitle className="flex items-center gap-3 text-xl md:text-2xl">
                <Calendar className="h-6 w-6 text-primary" />
                Choose Your Consultation Plan
              </DialogTitle>
            </DialogHeader>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
              {Object.entries(plans).map(([planKey, plan], index) => (
                <Card 
                  key={planKey}
                  className={`cursor-pointer transition-all duration-500 ease-in-out hover:shadow-xl hover:scale-105 ${
                    selectedPlan === planKey ? 'ring-2 ring-primary shadow-lg' : 'hover:shadow-lg'
                  } ${plan.isPrimary ? 'ring-2 ring-green-500 shadow-green-100' : ''}`} 
                  onClick={() => setSelectedPlan(planKey as typeof selectedPlan)}
                >
                  <CardHeader className="pb-4 relative">
                    {plan.badge && (
                      <div className={`absolute -top-3 left-4 px-3 py-1 rounded-full text-xs font-bold z-10 ${
                        plan.isPrimary 
                          ? 'bg-green-500 text-white' 
                          : planKey === 'mizaj' 
                            ? 'bg-blue-500 text-white'
                            : 'bg-primary text-primary-foreground'
                      }`}>
                        {plan.badge}
                      </div>
                    )}
                    <div className="flex items-center justify-between mb-4 mt-4">
                      <div className="flex-1">
                        <CardTitle className={`text-xl ${plan.isPrimary ? 'text-green-700' : 'text-foreground'}`}>
                          {plan.name}
                        </CardTitle>
                        <div className="flex items-baseline gap-1 mt-2">
                          <span className={`font-bold text-3xl ${
                            plan.isPrimary 
                              ? 'text-green-600' 
                              : planKey === 'mizaj' 
                                ? 'text-blue-600'
                                : 'text-teal-600'
                          } drop-shadow-lg`}>
                            ₹{plan.price}
                          </span>
                          {planKey === 'premium' && (
                            <span className="text-sm text-muted-foreground">/3 months</span>
                          )}
                        </div>
                      </div>
                      <input 
                        type="radio" 
                        checked={selectedPlan === planKey} 
                        onChange={() => setSelectedPlan(planKey as typeof selectedPlan)}
                        className="w-5 h-5 text-primary"
                      />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between py-2 border-b">
                      <span className="text-sm text-muted-foreground">Duration</span>
                      <span className="font-semibold text-sm">{plan.duration}</span>
                    </div>
                    <ul className="space-y-3 text-sm text-muted-foreground">
                      {plan.features.map((feature, idx) => (
                        <li 
                          key={idx}
                          className="relative cursor-pointer"
                          onMouseEnter={() => setHoveredFeature(`${planKey}-${idx}`)}
                          onMouseLeave={() => setHoveredFeature(null)}
                        >
                          <div className="flex items-start gap-2">
                            <span className="text-green-500 mt-0.5">✓</span>
                            <span className="flex-1">{feature.text}</span>
                          </div>
                          
                          {/* Hover description */}
                          <div className={`absolute top-full left-0 right-0 mt-2 p-3 bg-primary/10 border border-primary/20 rounded-lg shadow-lg backdrop-blur-sm z-10 transition-all duration-500 ease-in-out ${
                            hoveredFeature === `${planKey}-${idx}` 
                              ? 'opacity-100 translate-y-0 visible' 
                              : 'opacity-0 -translate-y-2 invisible'
                          }`}>
                            <p className="text-xs text-foreground font-medium">{feature.description}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Button 
              onClick={() => setStep('payment')} 
              className="w-full mt-4 md:mt-8 text-black font-medium text-base md:text-lg py-4 md:py-6 animate-[fade-in_0.8s_ease-out_0.5s] animate-fill-both"
              size="lg"
            >
              <CreditCard className="mr-2 h-5 w-5" />
              Book {plans[selectedPlan].name} - ₹{plans[selectedPlan].price}
            </Button>
          </div>
        )}

        {step === 'payment' && (
          <>
            <DialogHeader className="p-6 pb-0">
              <DialogTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Payment
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-6 p-6">
              <Card>
                <CardHeader>
                  <CardTitle>Payment Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>{plans[selectedPlan].name}</span>
                      <span className="text-teal-600 font-semibold">₹{plans[selectedPlan].price}</span>
                    </div>
                    <div className="border-t pt-4">
                      <div className="flex justify-between font-semibold text-lg">
                        <span>Total</span>
                        <span className="text-teal-600">₹{plans[selectedPlan].price}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <div className="flex gap-4">
                <Button 
                  variant="outline" 
                  onClick={() => setStep('booking')}
                  className="flex-1 text-black font-medium"
                >
                  Back
                </Button>
                <Button 
                  onClick={handlePaymentProcess}
                  disabled={isProcessing}
                  className="flex-1 text-black font-medium"
                >
                  {isProcessing ? "Processing..." : `Pay ₹${plans[selectedPlan].price} with Razorpay`}
                </Button>
              </div>
            </div>
          </>
        )}

        {step === 'success' && (
          <>
            <DialogHeader className="p-6 pb-0">
              <DialogTitle className="flex items-center gap-2 text-green-600">
                <CheckCircle className="h-5 w-5" />
                {plans[selectedPlan].name} Booked Successfully!
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-6 text-center p-6">
              <div className="space-y-4">
                <p className="text-muted-foreground">
                  Your {plans[selectedPlan].name.toLowerCase()} has been booked and payment processed successfully.
                </p>
                <Card className="bg-green-50 border-green-200">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-center gap-2 text-green-700">
                      <Gift className="h-5 w-5" />
                      <span className="font-semibold">Free Pre-Consultation Mizaj Assessment</span>
                    </div>
                    <p className="text-sm text-green-600 mt-2">
                      Complete your free Mizaj assessment to help Dr. Atqia prepare for your consultation.
                    </p>
                  </CardContent>
                </Card>
              </div>
              <div className="flex gap-4">
                <Button variant="outline" onClick={handleClose} className="flex-1 text-black font-medium">
                  Close
                </Button>
                <Button onClick={handleMizajComplete} className="flex-1 text-black font-medium">
                  Start Mizaj Assessment
                </Button>
              </div>
            </div>
          </>
        )}

      </DialogContent>
    </Dialog>
  );
};

export default ConsultationPopup;
