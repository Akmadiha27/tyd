
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const RefundPolicy = () => {
  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden">
      {/* Animated gradient background */}
      <div className="fixed inset-0 w-full h-full animate-gradient -z-10" />
      
      <Header />
      <main className="flex-1 relative z-10 pt-20">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-lg p-6 md:p-8">
            <h1 className="text-3xl md:text-4xl font-bold text-primary mb-6">Refund & Cancellation Policy</h1>
            <p className="text-sm text-gray-600 mb-8">Last Updated: August 20, 2025</p>
            
            <div className="prose prose-lg max-w-none space-y-6">
              <p className="text-gray-700 leading-relaxed text-lg">
                If a refund is approved, it will take 5–7 business days to be credited to the original payment method.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default RefundPolicy;
