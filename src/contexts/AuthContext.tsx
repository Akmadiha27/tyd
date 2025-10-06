
import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { AdminAuth, getAdminRedirectPath } from '@/lib/admin-auth';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isAdmin: boolean | null;
  userPlan: 'mizaj' | 'discovery' | 'fertility' | 'premium' | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<{ error: any }>;
  signUpWithEmail: (email: string, password: string) => Promise<{ error: any }>;
  checkAdminStatus: () => Promise<boolean>;
  getRedirectPath: () => string | null;
  updateUserPlan: (plan: 'mizaj' | 'discovery' | 'fertility' | 'premium') => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [userPlan, setUserPlan] = useState<'mizaj' | 'discovery' | 'fertility' | 'premium' | null>(null);

  useEffect(() => {
    // Initialize admin auth
    AdminAuth.initialize();

    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.email);
        setSession(session);
        setUser(session?.user ?? null);
        
        // Check admin status and user plan when user changes
        if (session?.user?.email) {
          const adminStatus = await AdminAuth.isAdminEmail(session.user.email);
          setIsAdmin(adminStatus);
          
          // Fetch user plan
          const plan = await AdminAuth.getUserActivePlan(session.user.id);
          setUserPlan(plan);
        } else {
          setIsAdmin(false);
          setUserPlan(null);
        }
        
        setLoading(false);
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user?.email) {
        const adminStatus = await AdminAuth.isAdminEmail(session.user.email);
        setIsAdmin(adminStatus);
      } else {
        setIsAdmin(false);
      }
      
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    const redirectUrl = `${window.location.origin}/`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectUrl
      }
    });
    
    if (error) {
      console.error('Google sign in error:', error);
      throw error;
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { error };
  };

  const signUpWithEmail = async (email: string, password: string) => {
    const redirectUrl = `${window.location.origin}/`;
    
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl
      }
    });
    return { error };
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('Sign out error:', error);
      throw error;
    }
    setIsAdmin(false);
  };

  const checkAdminStatus = async (): Promise<boolean> => {
    if (!user?.email) return false;
    const adminStatus = await AdminAuth.isAdminEmail(user.email);
    setIsAdmin(adminStatus);
    return adminStatus;
  };

  const getRedirectPath = (): string | null => {
    return getAdminRedirectPath(user?.email || null);
  };

  const updateUserPlan = async (plan: 'mizaj' | 'discovery' | 'fertility' | 'premium') => {
    if (!user) return { success: false, error: 'No user logged in' };
    
    const result = await AdminAuth.updateUserActivePlan(user.id, plan);
    if (result.success) {
      setUserPlan(plan);
    }
    return result;
  };

  const value = {
    user,
    session,
    loading,
    isAdmin,
    userPlan,
    signInWithGoogle,
    signOut,
    signInWithEmail,
    signUpWithEmail,
    checkAdminStatus,
    getRedirectPath,
    updateUserPlan,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
