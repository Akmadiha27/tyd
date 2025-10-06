
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const TermsConditions = () => {
  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden">
      {/* Animated gradient background */}
      <div className="fixed inset-0 w-full h-full animate-gradient -z-10" />
      
      <Header />
      <main className="flex-1 relative z-10 pt-20">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-lg p-6 md:p-8">
            <h1 className="text-3xl md:text-4xl font-bold text-primary mb-6">Terms & Conditions</h1>
            <p className="text-sm text-gray-600 mb-8">Last Updated: August 20, 2025</p>
            
            <div className="prose prose-lg max-w-none space-y-6">
              <p className="text-gray-700 leading-relaxed">
                These Terms of Use ("Terms") govern your access to and use of the website, application, and services (collectively, the "Service") provided by Unaniverse ("Company," "we," "our," or "us"). By accessing or using the Service, you ("User" or "you") agree to comply with and be bound by these Terms. If you do not agree, please do not use the Service.
              </p>

              <div className="space-y-8">
                <section>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">1. Acceptance of Terms</h2>
                  <div className="space-y-2 text-gray-700">
                    <p><strong>1.1</strong> By accessing or using the Service, you agree to these Terms and any additional policies posted on the Service.</p>
                    <p><strong>1.2</strong> The Company may update or modify these Terms at any time. Significant changes will be posted here with a revised "Last Updated" date. Continued use of the Service after updates constitutes acceptance of the new Terms.</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">2. Use of the Service</h2>
                  <div className="space-y-2 text-gray-700">
                    <p><strong>2.1</strong> The Service is intended for users who are at least 18 years old (or the minimum age of legal consent in your jurisdiction).</p>
                    <p><strong>2.2</strong> You agree to use the Service lawfully and not to:</p>
                    <ul className="list-disc ml-6 space-y-1">
                      <li>Violate applicable laws or regulations</li>
                      <li>Infringe intellectual property or other rights of others</li>
                      <li>Upload harmful, abusive, or disruptive material</li>
                      <li>Interfere with the security or functionality of the Service</li>
                    </ul>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">3. Account Registration</h2>
                  <div className="space-y-2 text-gray-700">
                    <p><strong>3.1</strong> Certain features may require an account. You agree to provide accurate, current, and complete information during registration.</p>
                    <p><strong>3.2</strong> You are responsible for safeguarding your login credentials and all activities under your account. Notify us immediately of any unauthorized access or breach of security.</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">4. Privacy and Data Collection</h2>
                  <p className="text-gray-700">Your use of the Service is also subject to our Privacy Policy, which explains how we collect, use, and safeguard your personal information.</p>
                </section>

                <section>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">5. Content</h2>
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-lg font-medium text-gray-800 mb-2">5.1 User Content</h3>
                      <p className="text-gray-700">You retain ownership of content you upload, post, or submit ("User Content"). By submitting User Content, you grant the Company a non-exclusive, royalty-free, worldwide license to use, display, and distribute such content in connection with the Service.</p>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium text-gray-800 mb-2">5.2 Prohibited Content</h3>
                      <p className="text-gray-700 mb-2">You may not upload, share, or distribute content that:</p>
                      <ul className="list-disc ml-6 space-y-1 text-gray-700">
                        <li>Violates third-party rights (including intellectual property)</li>
                        <li>Is defamatory, obscene, offensive, or unlawful</li>
                        <li>Contains viruses, malware, or harmful code</li>
                      </ul>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">6. Intellectual Property</h2>
                  <p className="text-gray-700">All intellectual property rights related to the Service (including design, software, and trademarks) are owned by the Company or its licensors. You may not copy, reproduce, or distribute any part of the Service without prior written consent, except as expressly permitted by these Terms.</p>
                </section>

                <section>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">7. Termination</h2>
                  <div className="space-y-2 text-gray-700">
                    <p><strong>7.1</strong> We may suspend or terminate your access to the Service without notice if you violate these Terms or engage in unlawful conduct.</p>
                    <p><strong>7.2</strong> You may terminate your account at any time by contacting us or using the account settings available within the Service.</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">8. Disclaimers & Limitation of Liability</h2>
                  <div className="space-y-2 text-gray-700">
                    <p><strong>8.1</strong> The Service is provided "as is" and "as available", without warranties of any kind.</p>
                    <p><strong>8.2</strong> We do not guarantee that the Service will be error-free, secure, or uninterrupted.</p>
                    <p><strong>8.3</strong> To the maximum extent permitted by law, the Company is not liable for indirect, incidental, or consequential damages, including loss of profits, data, or business opportunities.</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">9. Indemnification</h2>
                  <p className="text-gray-700">You agree to indemnify and hold harmless the Company, its affiliates, employees, and agents from any claims, damages, or expenses arising out of your use of the Service or your violation of these Terms.</p>
                </section>

                <section>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">10. Governing Law & Dispute Resolution</h2>
                  <div className="space-y-2 text-gray-700">
                    <p><strong>10.1</strong> These Terms are governed by the laws of India.</p>
                    <p><strong>10.2</strong> Disputes will be resolved by arbitration in Hyderabad, unless otherwise required by law.</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">11. General Provisions</h2>
                  <div className="space-y-2 text-gray-700">
                    <p><strong>Entire Agreement:</strong> These Terms constitute the entire agreement between you and the Company regarding the Service.</p>
                    <p><strong>Severability:</strong> If any part of these Terms is found invalid, the remaining provisions remain enforceable.</p>
                    <p><strong>Waiver:</strong> Our failure to enforce any right or provision does not constitute a waiver of that right.</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">12. Contact Information</h2>
                  <div className="text-gray-700 space-y-1">
                    <p>For questions or concerns regarding these Terms, please contact us:</p>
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

export default TermsConditions;
