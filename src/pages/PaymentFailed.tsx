
import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { XCircle, Home, RefreshCw } from "lucide-react";

const PaymentFailed = () => {
  const [searchParams] = useSearchParams();
  const [orderDetails, setOrderDetails] = useState<{
    order_id: string | null;
    reason: string | null;
  }>({
    order_id: null,
    reason: null
  });

  useEffect(() => {
    const orderId = searchParams.get("order_id");
    const reason = searchParams.get("reason") || "Payment was not completed";
    
    setOrderDetails({
      order_id: orderId,
      reason: reason
    });
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center p-4">
      <Card className="w-full max-w-md mx-auto text-center">
        <CardHeader>
          <div className="mx-auto mb-4">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
          </div>
          <CardTitle className="text-2xl text-red-600">
            Payment Failed
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            We're sorry, but your payment could not be processed successfully.
          </p>
          
          {orderDetails.order_id && (
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm font-medium">Order ID:</p>
              <p className="text-lg font-mono">{orderDetails.order_id}</p>
            </div>
          )}
          
          {orderDetails.reason && (
            <div className="bg-red-50 p-4 rounded-lg border border-red-200">
              <p className="text-sm font-medium text-red-800">Reason:</p>
              <p className="text-sm text-red-700">{orderDetails.reason}</p>
            </div>
          )}
          
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-800">
              💡 <strong>What can you do?</strong><br/>
              • Check your card details and try again<br/>
              • Ensure you have sufficient balance<br/>
              • Try using a different payment method<br/>
              • Contact your bank if the issue persists
            </p>
          </div>
          
          <div className="flex gap-3 pt-4">
            <Button asChild variant="outline" className="flex-1">
              <Link to="/">
                <Home className="w-4 h-4 mr-2" />
                Go Home
              </Link>
            </Button>
            <Button asChild className="flex-1">
              <Link to="/">
                <RefreshCw className="w-4 h-4 mr-2" />
                Try Again
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentFailed;
