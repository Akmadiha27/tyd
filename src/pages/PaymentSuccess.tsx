
import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Home, Receipt } from "lucide-react";

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const [orderDetails, setOrderDetails] = useState<{
    order_id: string | null;
    status: string;
  }>({
    order_id: null,
    status: "success"
  });

  useEffect(() => {
    // Get order details from URL parameters
    const orderId = searchParams.get("order_id");
    const paymentStatus = searchParams.get("status") || "success";
    
    setOrderDetails({
      order_id: orderId,
      status: paymentStatus
    });
  }, [searchParams]);

  const isSuccess = orderDetails.status === "success" || orderDetails.status === "paid";

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center p-4">
      <Card className="w-full max-w-md mx-auto text-center">
        <CardHeader>
          <div className="mx-auto mb-4">
            {isSuccess ? (
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            ) : (
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                <Receipt className="w-8 h-8 text-red-600" />
              </div>
            )}
          </div>
          <CardTitle className={`text-2xl ${isSuccess ? "text-green-600" : "text-red-600"}`}>
            {isSuccess ? "Payment Successful!" : "Payment Failed"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            {isSuccess 
              ? "Thank you for your payment. Your transaction has been completed successfully."
              : "We're sorry, but your payment could not be processed. Please try again."
            }
          </p>
          
          {orderDetails.order_id && (
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm font-medium">Order ID:</p>
              <p className="text-lg font-mono">{orderDetails.order_id}</p>
            </div>
          )}
          
          {isSuccess && (
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <p className="text-sm text-green-800">
                ✅ Payment of ₹500 completed successfully<br/>
                📧 A confirmation email will be sent shortly<br/>
                📱 You can track your order using the Order ID above
              </p>
            </div>
          )}
          
          <div className="flex gap-3 pt-4">
            <Button asChild variant="outline" className="flex-1">
              <Link to="/">
                <Home className="w-4 h-4 mr-2" />
                Go Home
              </Link>
            </Button>
            {!isSuccess && (
              <Button asChild className="flex-1">
                <Link to="/">
                  Try Again
                </Link>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentSuccess;
