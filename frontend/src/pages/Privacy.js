import { useNavigate, Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { ModeToggle } from '../components/mode-toggle';

function Privacy() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors py-12 px-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <Button 
            variant="ghost" 
            onClick={() => navigate(-1)} 
            className="hover:bg-accent"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <ModeToggle />
        </div>

        <div className="bg-card rounded-2xl shadow-sm border border-border p-8 md:p-12">
          <h1 className="text-3xl font-bold mb-8">Privacy Policy</h1>
          
          <div className="prose prose-slate dark:prose-invert max-w-none space-y-6 text-muted-foreground">
            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-2">1. Information We Collect</h2>
              <p>
                We only collect information about you if we have a reason to do so—for example, to provide our services, to communicate with you, or to make our services better. We collect this information from three sources: information you provide to us, information we collect automatically, and information from third-party sources (like Google).
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-2">2. Google API Services</h2>
              <p>
                SheetBridge's use and transfer to any other app of information received from Google APIs will adhere to 
                <a href="https://developers.google.com/terms/api-services-user-data-policy#additional_requirements_for_specific_api_scopes" className="text-orange-500 hover:underline mx-1">
                  Google API Services User Data Policy
                </a>, including the Limited Use requirements.
              </p>
              <p>
                Specifically, we access your Google Sheets and Drive files only to perform the actions you explicitly request through our API, such as reading or writing data to specific spreadsheets.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-2">3. How We Use Information</h2>
              <p>
                We use the information we collect to provide our services, such as creating and managing your spreadsheet APIs. We also use your information to communicate with you about our services and to provide customer support.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-2">4. Data Security</h2>
              <p>
                We take reasonable measures to protect your personal information in an effort to prevent loss, misuse, unauthorized access, disclosure, alteration, and destruction.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-2">5. Changes to This Policy</h2>
              <p>
                We may change this Privacy Policy from time to time. If we make changes, we will notify you by revising the date at the top of the policy.
              </p>
            </section>

            <section>
              <p className="text-sm italic">Last updated: January 8, 2026</p>
            </section>
          </div>
        </div>
      </div>
      
      <footer className="max-w-3xl mx-auto mt-12 text-center pb-12">
        <p className="text-muted-foreground text-sm">© 2025 SheetBridge. Built with ❤️.</p>
      </footer>
    </div>
  );
}

export default Privacy;
