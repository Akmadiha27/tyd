import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { 
  Upload, 
  FileText, 
  Eye, 
  Download, 
  Trash2, 
  Loader2, 
  CheckCircle, 
  XCircle, 
  Clock,
  ArrowLeft
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import ConsultationPopup from '@/components/ConsultationPopup';

interface Prescription {
  id: string;
  file_path: string;
  filename: string;
  ocr_text: string | null;
  ocr_status: 'pending' | 'processing' | 'done' | 'error';
  uploaded_at: string;
  created_at: string;
}

const DiscoveryPlan: React.FC = () => {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [uploading, setUploading] = useState(false);
  const [showConsultation, setShowConsultation] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Load prescriptions from localStorage for public access
    loadPrescriptionsFromStorage();
  }, []);

  const loadPrescriptionsFromStorage = () => {
    const stored = localStorage.getItem('discovery_prescriptions');
    if (stored) {
      try {
        setPrescriptions(JSON.parse(stored));
      } catch (error) {
        console.error('Error loading prescriptions from storage:', error);
      }
    }
  };

  const savePrescriptionsToStorage = (newPrescriptions: Prescription[]) => {
    localStorage.setItem('discovery_prescriptions', JSON.stringify(newPrescriptions));
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Check file type
    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
      toast.error('Please upload an image or PDF file');
      return;
    }

    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB');
      return;
    }

    setUploading(true);

    try {
      // Create a local file URL for display
      const fileUrl = URL.createObjectURL(file);
      
      // Create prescription entry
      const newPrescription: Prescription = {
        id: Date.now().toString(),
        file_path: fileUrl,
        filename: file.name,
        ocr_text: null,
        ocr_status: 'pending',
        uploaded_at: new Date().toISOString(),
        created_at: new Date().toISOString()
      };

      // Simulate OCR processing
      setTimeout(() => {
        const updatedPrescriptions = prescriptions.map(p => 
          p.id === newPrescription.id 
            ? { ...p, ocr_status: 'processing' }
            : p
        );
        setPrescriptions(updatedPrescriptions);
        savePrescriptionsToStorage(updatedPrescriptions);

        // Simulate OCR completion
        setTimeout(() => {
          const finalPrescriptions = prescriptions.map(p => 
            p.id === newPrescription.id 
              ? { 
                  ...p, 
                  ocr_status: 'done',
                  ocr_text: `OCR Result for ${file.name}:\n\nThis is a simulated OCR result. In a real implementation, this would contain the extracted text from your prescription.`
                }
              : p
          );
          setPrescriptions(finalPrescriptions);
          savePrescriptionsToStorage(finalPrescriptions);
          toast.success('OCR processing completed!');
        }, 3000);
      }, 1000);

      const updatedPrescriptions = [...prescriptions, newPrescription];
      setPrescriptions(updatedPrescriptions);
      savePrescriptionsToStorage(updatedPrescriptions);
      
      toast.success('File uploaded successfully! OCR processing started.');
    } catch (error) {
      console.error('Error uploading file:', error);
      toast.error('Failed to upload file');
    } finally {
      setUploading(false);
    }
  };

  const handleDeletePrescription = (id: string) => {
    const updatedPrescriptions = prescriptions.filter(p => p.id !== id);
    setPrescriptions(updatedPrescriptions);
    savePrescriptionsToStorage(updatedPrescriptions);
    toast.success('Prescription deleted successfully');
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'done':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'processing':
        return <Loader2 className="h-4 w-4 text-blue-600 animate-spin" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      done: 'default',
      processing: 'secondary',
      error: 'destructive',
      pending: 'outline'
    } as const;

    return (
      <Badge variant={variants[status as keyof typeof variants] || 'outline'}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Discovery Plan
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Upload your prescriptions and get instant OCR analysis to understand your medications and dosages.
            </p>
          </div>

          {/* Upload Section */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Upload Prescription
              </CardTitle>
              <CardDescription>
                Upload an image or PDF of your prescription for OCR analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="prescription-upload">Choose File</Label>
                  <Input
                    id="prescription-upload"
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleFileUpload}
                    disabled={uploading}
                    className="mt-1"
                  />
                </div>
                
                {uploading && (
                  <Alert>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <AlertDescription>
                      Uploading and processing your prescription...
                    </AlertDescription>
                  </Alert>
                )}

                <div className="text-sm text-gray-600">
                  <p>Supported formats: JPG, PNG, PDF</p>
                  <p>Maximum file size: 10MB</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Prescriptions List */}
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-gray-900">Your Prescriptions</h2>
            
            {prescriptions.length === 0 ? (
              <Card>
                <CardContent className="text-center py-8">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No prescriptions uploaded yet</p>
                  <p className="text-sm text-gray-500">Upload your first prescription to get started</p>
                </CardContent>
              </Card>
            ) : (
              prescriptions.map((prescription) => (
                <Card key={prescription.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-blue-600" />
                        <div>
                          <CardTitle className="text-lg">{prescription.filename}</CardTitle>
                          <CardDescription>
                            Uploaded on {new Date(prescription.uploaded_at).toLocaleDateString()}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(prescription.ocr_status)}
                        {getStatusBadge(prescription.ocr_status)}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeletePrescription(prescription.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  
                  {prescription.ocr_text && (
                    <CardContent>
                      <div className="space-y-3">
                        <h4 className="font-medium">OCR Result:</h4>
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <pre className="whitespace-pre-wrap text-sm text-gray-700">
                            {prescription.ocr_text}
                          </pre>
                        </div>
                      </div>
                    </CardContent>
                  )}
                </Card>
              ))
            )}
          </div>

          {/* Back Button */}
          <div className="mt-8 text-center">
            <Button
              variant="outline"
              onClick={() => navigate('/')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Button>
          </div>
        </div>
      </div>

      <ConsultationPopup 
        isOpen={showConsultation} 
        onClose={() => setShowConsultation(false)} 
      />
    </div>
  );
};

export default DiscoveryPlan;