import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { 
  Calendar, 
  Plus, 
  Edit, 
  Trash2, 
  Loader2, 
  CheckCircle, 
  MessageSquare,
  ArrowLeft,
  TrendingUp,
  Activity
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import ConsultationPopup from '@/components/ConsultationPopup';

interface FertilityProgress {
  id: number;
  user_id: string;
  date: string;
  diet_update: string | null;
  exercise_update: string | null;
  weight: number | null;
  notes: string | null;
  admin_feedback: string | null;
  updated_at: string;
  created_at: string;
}

const FertilityPlan: React.FC = () => {
  const [progressEntries, setProgressEntries] = useState<FertilityProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showConsultation, setShowConsultation] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<number | null>(null);
  const { user, userPlan } = useAuth();
  const navigate = useNavigate();

  // Form state
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    diet_update: '',
    exercise_update: '',
    weight: '',
    notes: ''
  });

  useEffect(() => {
    if (user) {
      fetchProgressEntries();
    }
  }, [user]);

  const fetchProgressEntries = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('fertility_progress')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false });

      if (error) throw error;
      setProgressEntries(data || []);
    } catch (error) {
      console.error('Error fetching progress entries:', error);
      toast.error('Failed to load progress entries');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSaving(true);
    try {
      const submitData = {
        user_id: user.id,
        date: formData.date,
        diet_update: formData.diet_update || null,
        exercise_update: formData.exercise_update || null,
        weight: formData.weight ? parseFloat(formData.weight) : null,
        notes: formData.notes || null
      };

      if (editingEntry) {
        // Update existing entry
        const { error } = await supabase
          .from('fertility_progress')
          .update(submitData)
          .eq('id', editingEntry);

        if (error) throw error;
        toast.success('Progress entry updated successfully!');
      } else {
        // Create new entry
        const { error } = await supabase
          .from('fertility_progress')
          .insert(submitData);

        if (error) throw error;
        toast.success('Progress entry added successfully!');
      }

      // Reset form and refresh data
      setFormData({
        date: new Date().toISOString().split('T')[0],
        diet_update: '',
        exercise_update: '',
        weight: '',
        notes: ''
      });
      setShowAddForm(false);
      setEditingEntry(null);
      fetchProgressEntries();
    } catch (error) {
      console.error('Error saving progress entry:', error);
      toast.error('Failed to save progress entry');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (entry: FertilityProgress) => {
    setFormData({
      date: entry.date,
      diet_update: entry.diet_update || '',
      exercise_update: entry.exercise_update || '',
      weight: entry.weight?.toString() || '',
      notes: entry.notes || ''
    });
    setEditingEntry(entry.id);
    setShowAddForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this progress entry?')) return;

    try {
      const { error } = await supabase
        .from('fertility_progress')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Progress entry deleted successfully');
      fetchProgressEntries();
    } catch (error) {
      console.error('Error deleting progress entry:', error);
      toast.error('Failed to delete progress entry');
    }
  };

  const cancelEdit = () => {
    setFormData({
      date: new Date().toISOString().split('T')[0],
      diet_update: '',
      exercise_update: '',
      weight: '',
      notes: ''
    });
    setShowAddForm(false);
    setEditingEntry(null);
  };

  const hasAccess = userPlan === 'fertility' || userPlan === 'premium';

  if (!user) {
    navigate('/login');
    return null;
  }

  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <Activity className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <CardTitle className="text-2xl font-semibold mb-2">Access Required</CardTitle>
            <CardDescription>
              You need to upgrade to the Fertility Plan to access daily progress tracking.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-4">
                Track your daily progress with diet, exercise, weight, and receive personalized feedback.
              </p>
              <Button 
                onClick={() => setShowConsultation(true)}
                className="w-full"
              >
                Upgrade to Fertility Plan
              </Button>
              <Button 
                variant="outline" 
                onClick={() => navigate('/user/dashboard')}
                className="w-full mt-2"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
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
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                Fertility Plan
              </h1>
              <p className="text-lg text-gray-600">
                Track your daily progress and receive personalized feedback
              </p>
            </div>
            <div className="flex space-x-2">
              <Button 
                onClick={() => setShowAddForm(true)}
                className="flex items-center"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Entry
              </Button>
              <Button 
                variant="outline" 
                onClick={() => navigate('/user/dashboard')}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
              </Button>
            </div>
          </div>

          {/* Add/Edit Form */}
          {showAddForm && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>
                  {editingEntry ? 'Edit Progress Entry' : 'Add Progress Entry'}
                </CardTitle>
                <CardDescription>
                  Record your daily progress for diet, exercise, and weight
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="date">Date</Label>
                      <Input
                        id="date"
                        type="date"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="weight">Weight (kg)</Label>
                      <Input
                        id="weight"
                        type="number"
                        step="0.1"
                        value={formData.weight}
                        onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                        placeholder="Enter your weight"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="diet_update">Diet Update</Label>
                    <Textarea
                      id="diet_update"
                      value={formData.diet_update}
                      onChange={(e) => setFormData({ ...formData, diet_update: e.target.value })}
                      placeholder="What did you eat today? Any dietary changes or observations?"
                      rows={3}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="exercise_update">Exercise Update</Label>
                    <Textarea
                      id="exercise_update"
                      value={formData.exercise_update}
                      onChange={(e) => setFormData({ ...formData, exercise_update: e.target.value })}
                      placeholder="What exercises did you do today? Duration, intensity, how you felt?"
                      rows={3}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="notes">Additional Notes</Label>
                    <Textarea
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="Any other observations, symptoms, or notes about your day?"
                      rows={3}
                    />
                  </div>
                  
                  <div className="flex space-x-2">
                    <Button type="submit" disabled={saving}>
                      {saving ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        editingEntry ? 'Update Entry' : 'Add Entry'
                      )}
                    </Button>
                    <Button type="button" variant="outline" onClick={cancelEdit}>
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Progress Entries */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="mr-2 h-5 w-5" />
                Your Progress Entries
              </CardTitle>
              <CardDescription>
                Track your daily progress and view admin feedback
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
                  <p>Loading progress entries...</p>
                </div>
              ) : progressEntries.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No progress entries yet</p>
                  <p className="text-sm text-muted-foreground">Add your first entry to start tracking your progress</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {progressEntries.map((entry) => (
                    <Card key={entry.id} className="p-4">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="font-semibold text-lg">
                            {new Date(entry.date).toLocaleDateString('en-US', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </h3>
                          {entry.weight && (
                            <p className="text-sm text-muted-foreground">
                              Weight: {entry.weight} kg
                            </p>
                          )}
                        </div>
                        <div className="flex space-x-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(entry)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(entry.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="space-y-3">
                        {entry.diet_update && (
                          <div>
                            <h4 className="font-medium text-sm text-gray-700 mb-1">Diet Update:</h4>
                            <p className="text-sm text-gray-600">{entry.diet_update}</p>
                          </div>
                        )}
                        
                        {entry.exercise_update && (
                          <div>
                            <h4 className="font-medium text-sm text-gray-700 mb-1">Exercise Update:</h4>
                            <p className="text-sm text-gray-600">{entry.exercise_update}</p>
                          </div>
                        )}
                        
                        {entry.notes && (
                          <div>
                            <h4 className="font-medium text-sm text-gray-700 mb-1">Notes:</h4>
                            <p className="text-sm text-gray-600">{entry.notes}</p>
                          </div>
                        )}
                        
                        {entry.admin_feedback && (
                          <div className="mt-4 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-400">
                            <div className="flex items-center mb-2">
                              <MessageSquare className="h-4 w-4 text-blue-600 mr-2" />
                              <h4 className="font-medium text-sm text-blue-800">Admin Feedback:</h4>
                            </div>
                            <p className="text-sm text-blue-700">{entry.admin_feedback}</p>
                          </div>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default FertilityPlan;