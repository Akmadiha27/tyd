// Notification system for admin alerts
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface NotificationConfig {
  enabled: boolean;
  adminEmails: string[];
  webhookUrl?: string;
}

export class NotificationService {
  private config: NotificationConfig;

  constructor(config: NotificationConfig) {
    this.config = config;
  }

  // Send notification for new assessment
  async notifyNewAssessment(userId: string, planSlug: string, assessmentId: string): Promise<void> {
    if (!this.config.enabled) return;

    try {
      // Get user info
      const { data: user } = await supabase
        .from('profiles')
        .select('full_name, email')
        .eq('id', userId)
        .single();

      const message = `New ${planSlug} assessment submitted by ${user?.full_name || 'User'} (${user?.email})`;
      
      await this.sendNotification({
        type: 'assessment_submitted',
        title: 'New Assessment Submitted',
        message,
        data: {
          userId,
          planSlug,
          assessmentId,
          userName: user?.full_name,
          userEmail: user?.email
        }
      });
    } catch (error) {
      console.error('Failed to send assessment notification:', error);
    }
  }

  // Send notification for prescription upload
  async notifyPrescriptionUpload(userId: string, filename: string, prescriptionId: string): Promise<void> {
    if (!this.config.enabled) return;

    try {
      const { data: user } = await supabase
        .from('profiles')
        .select('full_name, email')
        .eq('id', userId)
        .single();

      const message = `New prescription uploaded: ${filename} by ${user?.full_name || 'User'} (${user?.email})`;
      
      await this.sendNotification({
        type: 'prescription_uploaded',
        title: 'New Prescription Uploaded',
        message,
        data: {
          userId,
          filename,
          prescriptionId,
          userName: user?.full_name,
          userEmail: user?.email
        }
      });
    } catch (error) {
      console.error('Failed to send prescription notification:', error);
    }
  }

  // Send notification for journey start
  async notifyJourneyStart(userId: string, planSlug: string, journeyId: string): Promise<void> {
    if (!this.config.enabled) return;

    try {
      const { data: user } = await supabase
        .from('profiles')
        .select('full_name, email')
        .eq('id', userId)
        .single();

      const message = `${user?.full_name || 'User'} started a ${planSlug} journey`;
      
      await this.sendNotification({
        type: 'journey_started',
        title: 'New Journey Started',
        message,
        data: {
          userId,
          planSlug,
          journeyId,
          userName: user?.full_name,
          userEmail: user?.email
        }
      });
    } catch (error) {
      console.error('Failed to send journey notification:', error);
    }
  }

  // Send notification for OCR job completion
  async notifyOCRComplete(prescriptionId: string, status: 'success' | 'error', errorMessage?: string): Promise<void> {
    if (!this.config.enabled) return;

    try {
      const { data: prescription } = await supabase
        .from('prescriptions')
        .select(`
          filename,
          profiles!inner(full_name, email)
        `)
        .eq('id', prescriptionId)
        .single();

      if (!prescription) return;

      const message = status === 'success' 
        ? `OCR completed successfully for ${prescription.filename}`
        : `OCR failed for ${prescription.filename}: ${errorMessage}`;

      await this.sendNotification({
        type: 'ocr_completed',
        title: `OCR ${status === 'success' ? 'Completed' : 'Failed'}`,
        message,
        data: {
          prescriptionId,
          filename: prescription.filename,
          status,
          errorMessage,
          userName: prescription.profiles?.full_name,
          userEmail: prescription.profiles?.email
        }
      });
    } catch (error) {
      console.error('Failed to send OCR notification:', error);
    }
  }

  // Send notification for system alerts
  async notifySystemAlert(title: string, message: string, severity: 'info' | 'warning' | 'error' = 'info'): Promise<void> {
    if (!this.config.enabled) return;

    await this.sendNotification({
      type: 'system_alert',
      title,
      message,
      severity,
      data: { severity }
    });
  }

  // Generic notification sender
  private async sendNotification(notification: {
    type: string;
    title: string;
    message: string;
    severity?: 'info' | 'warning' | 'error';
    data?: any;
  }): Promise<void> {
    try {
      // Log to audit_logs table
      await supabase
        .from('audit_logs')
        .insert({
          action: `notification_${notification.type}`,
          details: {
            title: notification.title,
            message: notification.message,
            severity: notification.severity || 'info',
            ...notification.data
          }
        });

      // Send webhook if configured
      if (this.config.webhookUrl) {
        await fetch(this.config.webhookUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...notification,
            timestamp: new Date().toISOString(),
            adminEmails: this.config.adminEmails
          })
        });
      }

      // Show toast notification for admin users
      if (notification.severity === 'error') {
        toast.error(notification.message);
      } else if (notification.severity === 'warning') {
        toast.warning(notification.message);
      } else {
        toast.info(notification.message);
      }

    } catch (error) {
      console.error('Failed to send notification:', error);
    }
  }

  // Update configuration
  updateConfig(newConfig: Partial<NotificationConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  // Get current configuration
  getConfig(): NotificationConfig {
    return { ...this.config };
  }
}

// Singleton instance
const notificationService = new NotificationService({
  enabled: true,
  adminEmails: ['admin@unaniverse.com', 'support@unaniverse.com', 'asadmohammed181105@gmail.com'],
  webhookUrl: process.env.VITE_WEBHOOK_URL
});

export default notificationService;
