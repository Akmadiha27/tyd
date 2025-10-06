
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { CreditCard, Loader2 } from "lucide-react";

const PaymentButton = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const handlePayment = async () => {
    setIsProcessing(true);
    
    try {
      // Create Razorpay order
      const { data: orderData, error: orderError } = await supabase.functions.invoke(
        'create-razorpay-order',
        {
          body: {
            amount: 500, // Fixed amount ₹500
            currency: 'INR',
            receipt: `payment_${Date.now()}`,
            notes: {
              type: 'general_payment'
            }
          }
        }
      );

      if (orderError || !orderData.success) {
        throw new Error(orderData?.error || 'Failed to create payment order');
      }

      const { order, key_id } = orderData;

      // Initialize Razorpay checkout
      const options = {
        key: key_id,
        amount: order.amount,
        currency: order.currency,
        name: 'UNANIVERSE',
        description: 'Payment - ₹500',
        order_id: order.id,
        handler: async function (response: any) {
          // Verify payment
          const { data: verifyData, error: verifyError } = await supabase.functions.invoke(
            'verify-razorpay-payment',
            {
              body: {
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                consultation_data: {
                  type: 'general_payment',
                  amount: 500
                }
              }
            }
          );

          if (verifyError || !verifyData.success) {
            toast({
              title: "Payment Verification Failed",
              description: "Payment could not be verified. Please contact support.",
              variant: "destructive",
            });
            return;
          }

          // Payment successful
          toast({
            title: "Payment Successful!",
            description: "Your payment of ₹500 has been processed successfully.",
          });
        },
        theme: {
          color: '#0F766E'
        },
        modal: {
          ondismiss: function() {
            setIsProcessing(false);
          }
        }
      };

      // @ts-ignore - Razorpay is loaded via script tag
      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (error) {
      console.error('Payment error:', error);
      toast({
        title: "Payment Error",
        description: error instanceof Error ? error.message : "Failed to initiate payment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5" />
          Quick Payment
        </CardTitle>
        <CardDescription>
          Pay ₹500 securely with Razorpay
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="pt-4 border-t">
          <div className="flex justify-between items-center mb-4">
            <span className="font-medium">Amount to Pay:</span>
            <span className="text-2xl font-bold text-primary">₹500</span>
          </div>
          
          <Button 
            onClick={handlePayment} 
            disabled={isProcessing}
            className="w-full text-lg py-6"
            size="lg"
          >
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <CreditCard className="mr-2 h-5 w-5" />
                Pay ₹500 with Razorpay
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default PaymentButton;
