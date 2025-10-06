import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  User, 
  Calendar, 
  FileText, 
  Activity, 
  TrendingUp, 
  CheckCircle, 
  Clock,
  ArrowRight,
  Settings,
  LogOut,
  Plus
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import ConsultationPopup from '@/components/ConsultationPopup';

interface DashboardStats {
  mizajAssessments: number;
  prescriptions: number;
  progressEntries: number;
  lastActivity: string | null;
}

const UserDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    mizajAssessments: 0,
    prescriptions: 0,
    progressEntries: 0,
    lastActivity: null
  });
  const [loading, setLoading] = useState(true);
  const [showConsultation, setShowConsultation] = useState(false);
  const { user, userPlan, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchDashboardStats();
    }
  }, [user, userPlan]);

  const fetchDashboardStats = async () => {
    if (!user) return;

    try {
      const [mizajResult, prescriptionsResult, fertilityResult, premiumResult] = await Promise.allSettled([
        supabase.from('mizaj_assessments').select('id').eq('user_id', user.id),
        supabase.from('discovery_prescriptions').select('id').eq('user_id', user.id),
        supabase.from('fertility_progress').select('id').eq('user_id', user.id),
        supabase.from('premium_progress').select('id').eq('user_id', user.id)
      ]);

      const mizajCount = mizajResult.status === 'fulfilled' ? mizajResult.value.data?.length || 0 : 0;
      const prescriptionsCount = prescriptionsResult.status === 'fulfilled' ? prescriptionsResult.value.data?.length || 0 : 0;
      const fertilityCount = fertilityResult.status === 'fulfilled' ? fertilityResult.value.data?.length || 0 : 0;
      const premiumCount = premiumResult.status === 'fulfilled' ? premiumResult.value.data?.length || 0 : 0;

      setStats({
        mizajAssessments: mizajCount,
        prescriptions: prescriptionsCount,
        progressEntries: fertilityCount + premiumCount,
        lastActivity: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/');
    } catch (error) {
      console.error('Error signing out:', error);
      toast.error('Failed to sign out');
    }
  };

  const getPlanBadge = (plan: string) => {
    switch (plan) {
      case 'mizaj':
        return <Badge className="bg-green-600">Mizaj Plan</Badge>;
      case 'discovery':
        return <Badge className="bg-blue-600">Discovery Plan</Badge>;
      case 'fertility':
        return <Badge className="bg-pink-600">Fertility Plan</Badge>;
      case 'premium':
        return <Badge className="bg-purple-600">Premium Plan</Badge>;
      default:
        return <Badge variant="secondary">No Plan</Badge>;
    }
  };

  const getPlanFeatures = (plan: string) => {
    switch (plan) {
      case 'mizaj':
        return [
          'Mizaj Assessment',
          'Personalized recommendations',
          'Basic health insights'
        ];
      case 'discovery':
        return [
          'Prescription upload',
          'OCR analysis',
          'Document processing'
        ];
      case 'fertility':
        return [
          'Daily progress tracking',
          'Diet & exercise logging',
          'Admin feedback',
          'Progress analytics'
        ];
      case 'premium':
        return [
          'All Fertility features',
          'Medical report upload',
          'Advanced OCR analysis',
          'Priority support',
          'Comprehensive tracking'
        ];
      default:
        return ['Upgrade to unlock features'];
    }
  };

  const getQuickActions = (plan: string) => {
    const actions = [];
    
    if (plan === 'mizaj' || plan === 'premium') {
      actions.push({
        title: 'Take Mizaj Assessment',
        description: 'Discover your temperament',
        icon: <CheckCircle className="h-5 w-5" />,
        onClick: () => navigate('/user/mizaj-assessment'),
        color: 'bg-green-100 text-green-800'
      });
    }
    
    if (plan === 'discovery' || plan === 'premium') {
      actions.push({
        title: 'Upload Prescription',
        description: 'Get OCR analysis',
        icon: <FileText className="h-5 w-5" />,
        onClick: () => navigate('/user/discovery-plan'),
        color: 'bg-blue-100 text-blue-800'
      });
    }
    
    if (plan === 'fertility' || plan === 'premium') {
      actions.push({
        title: 'Add Progress Entry',
        description: 'Track daily progress',
        icon: <Activity className="h-5 w-5" />,
        onClick: () => navigate('/user/fertility-plan'),
        color: 'bg-pink-100 text-pink-800'
      });
    }
    
    if (plan === 'premium') {
      actions.push({
        title: 'Upload Medical Report',
        description: 'Advanced analysis',
        icon: <TrendingUp className="h-5 w-5" />,
        onClick: () => navigate('/user/premium-plan'),
        color: 'bg-purple-100 text-purple-800'
      });
    }
    
    return actions;
  };

  if (!user) {
    navigate('/login');
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                Welcome back, {user.user_metadata?.full_name || user.email?.split('@')[0]}!
              </h1>
              <p className="text-lg text-gray-600">
                Manage your health journey with Unaniverse
              </p>
            </div>
            <div className="flex items-center space-x-4">
              {getPlanBadge(userPlan || 'none')}
              <Button variant="outline" onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Mizaj Assessments</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.mizajAssessments}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <FileText className="h-8 w-8 text-blue-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Prescriptions</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.prescriptions}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <Activity className="h-8 w-8 text-pink-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Progress Entries</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.progressEntries}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <Calendar className="h-8 w-8 text-purple-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Last Activity</p>
                    <p className="text-sm font-bold text-gray-900">Today</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Plan Features */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Settings className="mr-2 h-5 w-5" />
                  Your Plan Features
                </CardTitle>
                <CardDescription>
                  Features available with your current plan
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {getPlanFeatures(userPlan || 'none').map((feature, index) => (
                    <div key={index} className="flex items-center">
                      <CheckCircle className="h-4 w-4 text-green-600 mr-3" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                </div>
                {userPlan === 'none' && (
                  <div className="mt-4">
                    <Button 
                      onClick={() => setShowConsultation(true)}
                      className="w-full"
                    >
                      Upgrade Your Plan
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Plus className="mr-2 h-5 w-5" />
                  Quick Actions
                </CardTitle>
                <CardDescription>
                  Common tasks for your plan
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {getQuickActions(userPlan || 'none').map((action, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      className="w-full justify-start h-auto p-4"
                      onClick={action.onClick}
                    >
                      <div className="flex items-center w-full">
                        <div className={`p-2 rounded-lg mr-3 ${action.color}`}>
                          {action.icon}
                        </div>
                        <div className="text-left">
                          <p className="font-medium">{action.title}</p>
                          <p className="text-sm text-gray-600">{action.description}</p>
                        </div>
                        <ArrowRight className="h-4 w-4 ml-auto" />
                      </div>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="mr-2 h-5 w-5" />
                Recent Activity
              </CardTitle>
              <CardDescription>
                Your latest health journey activities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No recent activity</p>
                <p className="text-sm text-muted-foreground">Start using your plan features to see activity here</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <ConsultationPopup 
        isOpen={showConsultation} 
        onClose={() => setShowConsultation(false)} 
      />
    </div>
  );
};

export default UserDashboard;