
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const ShippingPolicy = () => {
  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden">
      {/* Animated gradient background */}
      <div className="fixed inset-0 w-full h-full animate-gradient -z-10" />
      
      <Header />
      <main className="flex-1 relative z-10 pt-20">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-lg p-6 md:p-8">
            <h1 className="text-3xl md:text-4xl font-bold text-primary mb-6">Shipping Policy</h1>
            <p className="text-sm text-gray-600 mb-8">Last updated: August 20, 2025</p>
            
            <div className="prose prose-lg max-w-none space-y-6">
              <p className="text-gray-700 leading-relaxed">
                At Unaniverse, we currently provide online consultations and digital services, which means:
              </p>

              <div className="space-y-8">
                <section>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">1. No Physical Shipping Required</h2>
                  <div className="space-y-2 text-gray-700">
                    <p>Our fertility consultations, wellness plans, and resources are delivered online.</p>
                    <p>You will receive confirmation and details via email after booking.</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">2. Digital Resources</h2>
                  <p className="text-gray-700">
                    If you purchase digital resources (e-books, guides, or PDF plans), these will be delivered instantly to your registered email address.
                  </p>
                </section>

                <section>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">3. Future Physical Products</h2>
                  <div className="space-y-2 text-gray-700">
                    <p>If Unaniverse introduces physical products (such as herbal remedies or wellness kits), we will clearly display shipping costs, timelines, and available regions at checkout.</p>
                    <p>Shipping times may vary depending on your location.</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">4. Order Support</h2>
                  <div className="text-gray-700 space-y-1">
                    <p>For any concerns regarding delivery of digital resources or (in future) physical products, please contact us at:</p>
                    <p className="text-primary font-semibold">📧 dratqiaasnah0007@gmail.com</p>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ShippingPolicy;
