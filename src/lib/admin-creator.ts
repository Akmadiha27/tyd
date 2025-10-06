// Simple Admin Account Creator
// This utility creates admin accounts with password 123456789

import { supabase } from '@/integrations/supabase/client';

export interface AdminAccount {
  email: string;
  password: string;
  fullName: string;
}

export const ADMIN_ACCOUNTS: AdminAccount[] = [
  {
    email: 'asadmohammed181105@gmail.com',
    password: '123456789',
    fullName: 'Asad Mohammed'
  },
  {
    email: 'admin@unaniverse.com',
    password: '123456789',
    fullName: 'Unaniverse Admin'
  },
  {
    email: 'support@unaniverse.com',
    password: '123456789',
    fullName: 'Unaniverse Support'
  }
];

export async function createAdminAccount(account: AdminAccount): Promise<{ success: boolean; error?: string }> {
  try {
    const { data, error } = await supabase.auth.signUp({
      email: account.email,
      password: account.password,
      options: {
        data: {
          full_name: account.fullName,
          role: 'admin'
        }
      }
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function createAllAdminAccounts(): Promise<{
  successful: string[];
  failed: { email: string; error: string }[];
}> {
  const successful: string[] = [];
  const failed: { email: string; error: string }[] = [];

  for (const account of ADMIN_ACCOUNTS) {
    const result = await createAdminAccount(account);
    if (result.success) {
      successful.push(account.email);
    } else {
      failed.push({ email: account.email, error: result.error || 'Unknown error' });
    }
  }

  return { successful, failed };
}

// Make functions available globally for console use
if (typeof window !== 'undefined') {
  (window as any).createAdminAccount = createAdminAccount;
  (window as any).createAllAdminAccounts = createAllAdminAccounts;
  (window as any).ADMIN_ACCOUNTS = ADMIN_ACCOUNTS;
  
  console.log('🔧 Admin account functions available:');
  console.log('- createAdminAccount({email, password, fullName}) - Create single admin account');
  console.log('- createAllAdminAccounts() - Create all admin accounts');
  console.log('- ADMIN_ACCOUNTS - Array of admin account details');
}
