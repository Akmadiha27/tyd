
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const PrivacyPolicy = () => {
  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden">
      {/* Animated gradient background */}
      <div className="fixed inset-0 w-full h-full animate-gradient -z-10" />
      
      <Header />
      <main className="flex-1 relative z-10 pt-20">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-lg p-6 md:p-8">
            <h1 className="text-3xl md:text-4xl font-bold text-primary mb-6">Privacy Policy</h1>
            <p className="text-sm text-gray-600 mb-8">Last Updated: August 20, 2025</p>
            
            <div className="prose prose-lg max-w-none space-y-6">
              <p className="text-gray-700 leading-relaxed">
                Unaniverse ("Company," "we," "our," or "us") respects your privacy and is committed to protecting the personal information you share with us. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website, use our application, or access our services (collectively, the "Service").
              </p>
              
              <p className="text-gray-700 leading-relaxed">
                By using our Service, you agree to the practices described in this Privacy Policy. Please read it carefully.
              </p>

              <div className="space-y-8">
                <section>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">1. Information We Collect</h2>
                  
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-medium text-gray-800 mb-2">1.1 Personal Information</h3>
                      <p className="text-gray-700 mb-2">We may collect personal information that you provide when you interact with our Service, such as:</p>
                      <ul className="list-disc ml-6 space-y-1 text-gray-700">
                        <li>Name</li>
                        <li>Email address</li>
                        <li>Phone number</li>
                        <li>Billing address</li>
                        <li>Payment information</li>
                        <li>Account login credentials</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-lg font-medium text-gray-800 mb-2">1.2 Usage Data</h3>
                      <p className="text-gray-700 mb-2">We automatically collect information about how you interact with the Service, including:</p>
                      <ul className="list-disc ml-6 space-y-1 text-gray-700">
                        <li>IP address</li>
                        <li>Browser type and version</li>
                        <li>Device information</li>
                        <li>Pages visited</li>
                        <li>Time and date of access</li>
                        <li>Referring URL</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-lg font-medium text-gray-800 mb-2">1.3 Cookies and Tracking Technologies</h3>
                      <p className="text-gray-700">We use cookies and similar tracking technologies to improve your experience and store certain information. For details, please see our Cookie Policy.</p>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">2. How We Use Your Information</h2>
                  <p className="text-gray-700 mb-2">We use the information we collect to:</p>
                  <ul className="list-disc ml-6 space-y-1 text-gray-700">
                    <li>Provide, maintain, and improve our Service</li>
                    <li>Personalize your experience and communicate with you</li>
                    <li>Process transactions and manage payments</li>
                    <li>Respond to inquiries and provide customer support</li>
                    <li>Send updates, offers, or promotional materials (you may opt out at any time)</li>
                    <li>Comply with legal obligations and enforce our policies</li>
                  </ul>
                </section>

                <section>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">3. How We Share Your Information</h2>
                  <p className="text-gray-700 mb-2">We may share your information in the following situations:</p>
                  <div className="space-y-2 text-gray-700">
                    <p><strong>Service Providers:</strong> With trusted third-party vendors (e.g., payment processors, hosting services) who assist us in delivering our Service.</p>
                    <p><strong>Legal Requirements:</strong> If required by law, regulation, or government authority, or to protect our rights and prevent fraud.</p>
                    <p><strong>Business Transfers:</strong> In the event of a merger, acquisition, or sale, your data may be transferred as part of the business transaction.</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">4. Data Security</h2>
                  <p className="text-gray-700">We implement administrative, technical, and physical safeguards to protect your personal information. However, no method of online transmission or storage is 100% secure. While we strive to protect your data, we cannot guarantee its absolute security.</p>
                </section>

                <section>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">5. Data Retention</h2>
                  <p className="text-gray-700">We retain your personal data only as long as necessary for the purposes outlined in this Privacy Policy, unless a longer period is required by law. Once data is no longer needed, it will be securely deleted or anonymized.</p>
                </section>

                <section>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">6. Your Privacy Rights</h2>
                  <p className="text-gray-700 mb-2">Depending on your location, you may have rights such as:</p>
                  <ul className="list-disc ml-6 space-y-1 text-gray-700">
                    <li><strong>Access:</strong> Request a copy of your personal data.</li>
                    <li><strong>Correction:</strong> Request corrections to inaccurate or incomplete information.</li>
                    <li><strong>Deletion:</strong> Request deletion of your personal data (subject to legal requirements).</li>
                    <li><strong>Opt-Out of Marketing:</strong> Unsubscribe from promotional emails.</li>
                    <li><strong>Data Portability:</strong> Request your personal data in a portable format.</li>
                    <li><strong>Withdraw Consent:</strong> Withdraw consent where applicable.</li>
                  </ul>
                  <p className="text-gray-700 mt-2">To exercise these rights, please contact us at the details provided below.</p>
                </section>

                <section>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">7. Children's Privacy</h2>
                  <p className="text-gray-700">Our Service is not intended for individuals under the age of 16. We do not knowingly collect personal data from children under 16. If we discover such data, we will delete it promptly.</p>
                </section>

                <section>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">8. International Transfers</h2>
                  <p className="text-gray-700">Your information may be transferred to and processed in countries outside your residence. By using our Service, you consent to these transfers, even where data protection laws may differ from your local laws.</p>
                </section>

                <section>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">9. Updates to This Privacy Policy</h2>
                  <p className="text-gray-700">We may update this Privacy Policy periodically. Any significant changes will be posted here along with the "Last Updated" date. Continued use of the Service after updates indicates acceptance of the revised policy.</p>
                </section>

                <section>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">10. Contact Us</h2>
                  <div className="text-gray-700 space-y-1">
                    <p>If you have any questions or concerns about this Privacy Policy, please contact us:</p>
                    <p className="font-medium">unaniverse.com</p>
                    <p>NMDC Colony, Venkatadri Colony, Masab Tank, Hyderabad</p>
                    <p className="text-primary">dratqiaasnah0007@gmail.com</p>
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

export default PrivacyPolicy;
