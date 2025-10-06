import { useState } from "react";
import MizajTemperament from "@/components/sections/MizajAssessment";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ConsultationPopup from "@/components/ConsultationPopup";

const MizajAssessment = () => {
  const [showConsultation, setShowConsultation] = useState(false);
  const [assessmentCompleted, setAssessmentCompleted] = useState(false);
  const navigate = useNavigate();

  // Check if assessment was completed in this session
  const checkSessionAssessment = () => {
    const completed = localStorage.getItem('mizaj_assessment_completed');
    return completed === 'true';
  };

  const handleAssessmentComplete = () => {
    setAssessmentCompleted(true);
    localStorage.setItem('mizaj_assessment_completed', 'true');
  };

  // Check if assessment was completed in this session
  const isCompleted = checkSessionAssessment() || assessmentCompleted;

  if (isCompleted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CheckCircle className="mx-auto h-12 w-12 text-green-600 mb-4" />
            <CardTitle className="text-2xl font-semibold mb-2">Assessment Completed!</CardTitle>
            <CardDescription>
              You have successfully completed the Mizaj Assessment.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-4">
                Your results are displayed below. You can retake the assessment if needed.
              </p>
              <Button 
                variant="outline" 
                onClick={() => {
                  setAssessmentCompleted(false);
                  localStorage.removeItem('mizaj_assessment_completed');
                }}
                className="w-full mt-2"
              >
                Retake Assessment
              </Button>
              <Button 
                variant="outline" 
                onClick={() => navigate('/')}
                className="w-full mt-2"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Home
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Mizaj Assessment
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Discover your unique temperament and receive personalized health recommendations based on traditional medicine principles.
            </p>
          </div>
          
          <MizajTemperament onComplete={handleAssessmentComplete} />
        </div>
      </div>
    </div>
  );
};

export default MizajAssessment;