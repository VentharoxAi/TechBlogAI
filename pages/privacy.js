import PublicLayout from '../components/PublicLayout'
import SEO from '../components/SEO'

export default function PrivacyPolicy() {
  const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'TechBlog Pro'
  const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://yourdomain.com'

  return (
    <PublicLayout>
      <SEO title="Privacy Policy" description={`Privacy policy for ${SITE_NAME}`} url="/privacy" />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
          Privacy Policy
        </h1>
        <p className="text-gray-400 text-sm mb-8">Last updated: {new Date().toLocaleDateString()}</p>

        <div className="prose prose-lg max-w-none">
          <h2>1. Information We Collect</h2>
          <p>
            {SITE_NAME} ("we", "our", "us") collects information you provide directly to us, such as your email address when you subscribe to our newsletter. We also automatically collect certain information about your device and how you interact with our site.
          </p>

          <h2>2. How We Use Your Information</h2>
          <p>We use the information we collect to:</p>
          <ul>
            <li>Send you newsletters and updates (if subscribed)</li>
            <li>Improve and optimize our website</li>
            <li>Analyze traffic and usage patterns</li>
            <li>Serve relevant advertisements via Google AdSense</li>
          </ul>

          <h2>3. Google AdSense</h2>
          <p>
            We use Google AdSense to display advertisements on our website. Google AdSense uses cookies to serve ads based on a user's prior visits to our website or other websites. You can opt out of personalized advertising by visiting Google's Ads Settings.
          </p>

          <h2>4. Cookies</h2>
          <p>
            Our website uses cookies to enhance your experience. These include session cookies (deleted after you close your browser) and persistent cookies (remain until deleted). Third-party advertising partners may also place cookies on your device.
          </p>

          <h2>5. Third-Party Links</h2>
          <p>
            Our website may contain links to external sites. We are not responsible for the privacy practices or content of those sites.
          </p>

          <h2>6. Data Security</h2>
          <p>
            We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction.
          </p>

          <h2>7. Contact Us</h2>
          <p>
            If you have any questions about this Privacy Policy, please contact us at: <a href={`mailto:admin@${new URL(SITE_URL).hostname}`}>admin@{new URL(SITE_URL).hostname.replace('www.', '')}</a>
          </p>
        </div>
      </div>
    </PublicLayout>
  )
}
