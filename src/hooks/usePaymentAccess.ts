import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

interface PaymentAccess {
  mizajAssessment: boolean;
  discoveryPlan: boolean;
  fertilityPlan: boolean;
  premiumPlan: boolean;
}

export const usePaymentAccess = () => {
  const [access, setAccess] = useState<PaymentAccess>({
    mizajAssessment: false,
    discoveryPlan: false,
    fertilityPlan: false,
    premiumPlan: false,
  });
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    checkPaymentAccess();
  }, [user]);

  const checkPaymentAccess = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      // Fetch all completed payments for the user
      const { data: payments, error } = await supabase
        .from('payments')
        .select('plan_type')
        .eq('user_id', user.id)
        .eq('status', 'completed');

      if (error) throw error;

      const planTypes = payments?.map(p => p.plan_type) || [];

      setAccess({
        mizajAssessment: planTypes.includes('mizaj'),
        discoveryPlan: planTypes.includes('discovery'),
        fertilityPlan: planTypes.includes('fertility'),
        premiumPlan: planTypes.includes('premium'),
      });
    } catch (error) {
      console.error('Error checking payment access:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshAccess = () => {
    setLoading(true);
    checkPaymentAccess();
  };

  return { access, loading, refreshAccess };
};