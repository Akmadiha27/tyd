import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lock, CheckCircle, Calendar, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ConsultationPopup from "@/components/ConsultationPopup";
import { CAL_BOOKING_URL } from "@/config";

const Consultation = () => {
  const [hasAccess, setHasAccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showConsultation, setShowConsultation] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    checkAccess();
  }, [user]);

  const checkAccess = async () => {
    if (!user) {
      navigate('/auth');
      return;
    }

    try {
      // Check if user has paid for discovery plan
      const { data: payments, error } = await supabase
        .from('payments')
        .select('*')
        .eq('user_id', user.id)
        .eq('plan_type', 'discovery')
        .eq('status', 'completed');

      if (error) throw error;

      setHasAccess(payments && payments.length > 0);
    } catch (error) {
      console.error('Error checking access:', error);
      setHasAccess(false);
    } finally {
      setLoading(false);
    }
  };

  const handleScheduleConsultation = () => {
    const url = CAL_BOOKING_URL || 'https://cal.com';
    window.open(url, '_blank');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mb-4">
              <Lock className="w-8 h-8 text-destructive" />
            </div>
            <CardTitle className="text-2xl">Access Required</CardTitle>
            <CardDescription>
              You need to purchase the Discovery Plan to schedule a consultation.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-accent/10 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-primary">Discovery Plan</h3>
                <span className="bg-primary text-primary-foreground px-2 py-1 rounded-full text-xs font-medium">
                  MOST POPULAR
                </span>
              </div>
              <p className="text-2xl font-bold text-foreground mb-2">₹199</p>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Procedure explanation</li>
                <li>• Basic fertility guidance</li>
                <li>• First-step consultation</li>
                <li>• 20-25 minutes duration</li>
              </ul>
            </div>
            <div className="space-y-2">
              <Button 
                onClick={() => setShowConsultation(true)}
                className="w-full"
              >
                Purchase Discovery Plan
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setLoading(true);
                  checkAccess();
                }}
                className="w-full"
                disabled={loading}
              >
                {loading ? "Checking..." : "Refresh Access"}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => navigate('/')}
                className="w-full"
              >
                Go Back Home
              </Button>
            </div>
          </CardContent>
        </Card>

        <ConsultationPopup 
          isOpen={showConsultation}
          onClose={() => setShowConsultation(false)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Schedule Your Consultation
            </h1>
            <p className="text-muted-foreground">
              You have access to schedule a consultation with our fertility specialists
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary" />
                  Book Your Appointment
                </CardTitle>
                <CardDescription>
                  Schedule a convenient time for your fertility consultation
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-accent/10 p-4 rounded-lg">
                  <h3 className="font-semibold text-primary mb-2">Your Discovery Plan Includes:</h3>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Detailed procedure explanation</li>
                    <li>• Basic fertility guidance</li>
                    <li>• Personalized first-step consultation</li>
                    <li>• 20-25 minutes with our specialist</li>
                  </ul>
                </div>
                <Button 
                  onClick={handleScheduleConsultation}
                  className="w-full"
                  size="lg"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Schedule on Cal.com
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>What to Expect</CardTitle>
                <CardDescription>
                  Prepare for your consultation
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center mt-0.5">
                      <span className="text-xs font-semibold text-primary">1</span>
                    </div>
                    <div>
                      <h4 className="font-medium">Pre-consultation Preparation</h4>
                      <p className="text-sm text-muted-foreground">Gather your medical history and current symptoms</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center mt-0.5">
                      <span className="text-xs font-semibold text-primary">2</span>
                    </div>
                    <div>
                      <h4 className="font-medium">Virtual Consultation</h4>
                      <p className="text-sm text-muted-foreground">Meet with our fertility specialist via video call</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center mt-0.5">
                      <span className="text-xs font-semibold text-primary">3</span>
                    </div>
                    <div>
                      <h4 className="font-medium">Personalized Plan</h4>
                      <p className="text-sm text-muted-foreground">Receive tailored recommendations and next steps</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Consultation;