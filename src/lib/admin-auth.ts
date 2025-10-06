// Admin authentication utilities
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';

type AdminEmail = Database['public']['Tables']['admin_emails']['Row'];
type UserProfile = Database['public']['Tables']['users_profiles']['Row'];
type PlanType = 'mizaj' | 'discovery' | 'fertility' | 'premium';

export class AdminAuth {
  private static adminEmails: string[] = [];
  private static initialized = false;

  // Initialize admin emails from environment or database
  static async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      // First try to get from environment variables
      const envEmails = import.meta.env.VITE_ADMIN_EMAILS;
      if (envEmails) {
        this.adminEmails = envEmails.split(',').map(email => email.trim());
      }

      // Also fetch from database for redundancy
      const { data: dbEmails, error } = await supabase
        .from('admin_emails')
        .select('email')
        .eq('is_active', true);

      if (!error && dbEmails) {
        const dbEmailList = dbEmails.map(row => row.email);
        // Merge with env emails, removing duplicates
        this.adminEmails = [...new Set([...this.adminEmails, ...dbEmailList])];
      }

      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize admin emails:', error);
      // Fallback to hardcoded emails if everything fails
      this.adminEmails = ['admin@unaniverse.com', 'support@unaniverse.com', 'asadmohammed181105@gmail.com'];
      this.initialized = true;
    }
  }

  // Check if an email is an admin email
  static async isAdminEmail(email: string): Promise<boolean> {
    await this.initialize();
    return this.adminEmails.includes(email.toLowerCase());
  }

  // Get current user's admin status
  static async isCurrentUserAdmin(): Promise<boolean> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user?.email) return false;
    return this.isAdminEmail(user.email);
  }

  // Get all admin emails
  static async getAdminEmails(): Promise<string[]> {
    await this.initialize();
    return [...this.adminEmails];
  }

  // Add new admin email (only for existing admins)
  static async addAdminEmail(email: string, addedBy: string): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase
        .from('admin_emails')
        .insert({
          email: email.toLowerCase(),
          added_by: addedBy,
          is_active: true
        });

      if (error) {
        return { success: false, error: error.message };
      }

      // Update local cache
      this.adminEmails.push(email.toLowerCase());
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Failed to add admin email' };
    }
  }

  // Remove admin email
  static async removeAdminEmail(email: string): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase
        .from('admin_emails')
        .update({ is_active: false })
        .eq('email', email.toLowerCase());

      if (error) {
        return { success: false, error: error.message };
      }

      // Update local cache
      this.adminEmails = this.adminEmails.filter(e => e !== email.toLowerCase());
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Failed to remove admin email' };
    }
  }

  // Log admin action
  static async logAction(action: string, details: Record<string, any> = {}): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      await supabase
        .from('audit_logs')
        .insert({
          actor_user_id: user?.id || null,
          action,
          details
        });
    } catch (error) {
      console.error('Failed to log admin action:', error);
    }
  }

  // Get user's active plan
  static async getUserActivePlan(userId: string): Promise<PlanType> {
    try {
      const { data, error } = await supabase
        .from('users_profiles')
        .select('active_plan')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error fetching user active plan:', error);
        return 'mizaj'; // Default plan
      }

      return (data?.active_plan as PlanType) || 'mizaj';
    } catch (error) {
      console.error('Error fetching user active plan:', error);
      return 'mizaj'; // Default plan
    }
  }

  // Update user's active plan
  static async updateUserActivePlan(userId: string, plan: PlanType): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase
        .from('users_profiles')
        .upsert({
          id: userId,
          active_plan: plan,
          updated_at: new Date().toISOString()
        });

      if (error) {
        console.error('Error updating user active plan:', error);
        return { success: false, error: error.message };
      }

      // Log the action
      await this.logAction('update_user_plan', { userId, plan });
      return { success: true };
    } catch (error) {
      console.error('Error updating user active plan:', error);
      return { success: false, error: 'Failed to update user plan' };
    }
  }

  // Get user profile or create if doesn't exist
  static async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      const { data, error } = await supabase
        .from('users_profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error && error.code === 'PGRST116') {
        // Profile doesn't exist, create it
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: newProfile, error: createError } = await supabase
            .from('users_profiles')
            .insert({
              id: userId,
              email: user.email!,
              active_plan: 'mizaj'
            })
            .select()
            .single();

          if (createError) {
            console.error('Error creating user profile:', createError);
            return null;
          }

          return newProfile;
        }
      } else if (error) {
        console.error('Error fetching user profile:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      return null;
    }
  }

  // Get redirect path based on user's plan
  static async getUserRedirectPath(userId: string): Promise<string> {
    const activePlan = await this.getUserActivePlan(userId);
    
    switch (activePlan) {
      case 'mizaj':
        return '/user/mizaj-assessment';
      case 'discovery':
        return '/user/discovery-plan';
      case 'fertility':
        return '/user/fertility-plan';
      case 'premium':
        return '/user/premium-plan';
      default:
        return '/user/dashboard';
    }
  }
}

// Admin route protection hook
export const useAdminAuth = () => {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAdminStatus = async () => {
      try {
        const adminStatus = await AdminAuth.isCurrentUserAdmin();
        setIsAdmin(adminStatus);
      } catch (error) {
        console.error('Failed to check admin status:', error);
        setIsAdmin(false);
      } finally {
        setLoading(false);
      }
    };

    checkAdminStatus();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
        await checkAdminStatus();
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  return { isAdmin, loading };
};

// Admin redirect utility
export const getAdminRedirectPath = (userEmail: string | null): string | null => {
  if (!userEmail) return null;
  
  // Check if user is admin (synchronous check for immediate redirect)
  const adminEmails = ['admin@unaniverse.com', 'support@unaniverse.com', 'asadmohammed181105@gmail.com'];
  if (adminEmails.includes(userEmail.toLowerCase())) {
    return '/admin/dashboard';
  }
  
  return null;
};
