import React from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';

const PrivacyPolicy: React.FC = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <div className="flex items-center justify-center py-12 px-4">
        <div className="max-w-4xl w-full bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-center mb-8">Privacy Policy</h1>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Introduction</h2>
            <p className="text-gray-700 leading-relaxed">
              This Privacy Policy describes how we collect, use, and protect your personal information when you use our website and services. We are committed to safeguarding your privacy and ensuring transparency in our data practices.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Data We Collect</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              We may collect the following types of information:
            </p>
            <ul className="list-disc list-inside text-gray-700 leading-relaxed">
              <li>Personal information you provide directly, such as name, email address, and contact details.</li>
              <li>Usage data, including pages visited, time spent on the site, and interaction patterns.</li>
              <li>Technical information, such as IP address, browser type, and device information.</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">How We Use Data</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              The information we collect is used for the following purposes:
            </p>
            <ul className="list-disc list-inside text-gray-700 leading-relaxed">
              <li>To provide and maintain our services.</li>
              <li>To communicate with you about our services and updates.</li>
              <li>To improve our website and user experience.</li>
              <li>To comply with legal obligations.</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Cookies</h2>
            <p className="text-gray-700 leading-relaxed">
              We use cookies and similar technologies to enhance your browsing experience, analyze site traffic, and personalize content. You can manage your cookie preferences through your browser settings.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">User Rights</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              You have the following rights regarding your personal data:
            </p>
            <ul className="list-disc list-inside text-gray-700 leading-relaxed">
              <li><strong>Access:</strong> Request a copy of your personal data.</li>
              <li><strong>Correction:</strong> Request correction of inaccurate data.</li>
              <li><strong>Deletion:</strong> Request deletion of your data.</li>
              <li><strong>Portability:</strong> Request transfer of your data.</li>
              <li><strong>Objection:</strong> Object to processing of your data.</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Data Retention</h2>
            <p className="text-gray-700 leading-relaxed">
              We retain your personal data only as long as necessary for the purposes outlined in this policy, or as required by law. Account data is retained while your account is active and for a reasonable period thereafter for backup and legal purposes.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Legal Basis for Processing</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              We process your data under the following legal bases (GDPR Article 6):
            </p>
            <ul className="list-disc list-inside text-gray-700 leading-relaxed">
              <li><strong>Consent:</strong> When you explicitly agree to data processing.</li>
              <li><strong>Contract:</strong> To provide services you have requested.</li>
              <li><strong>Legitimate Interest:</strong> To improve our services and communicate with you.</li>
              <li><strong>Legal Obligation:</strong> To comply with applicable laws.</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Data Security</h2>
            <p className="text-gray-700 leading-relaxed">
              We implement appropriate technical and organizational measures to protect your data, including encryption, access controls, and regular security assessments.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">International Transfers</h2>
            <p className="text-gray-700 leading-relaxed">
              Your data may be transferred to and processed in countries other than your own. We ensure appropriate safeguards are in place for such transfers.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Effective Date and Changes</h2>
            <p className="text-gray-700 leading-relaxed">
              This Privacy Policy is effective as of [Date] and was last updated on [Date]. We will notify you of any material changes.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Children's Privacy</h2>
            <p className="text-gray-700 leading-relaxed">
              Our services are not intended for children under 13. We do not knowingly collect personal data from children under 13. If we become aware of such collection, we will delete the data immediately.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Contact Us</h2>
            <p className="text-gray-700 leading-relaxed">
              If you have any questions about this Privacy Policy or our data practices, please contact us at privacy@medhamatrix.com.
            </p>
          </section>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default PrivacyPolicy;
