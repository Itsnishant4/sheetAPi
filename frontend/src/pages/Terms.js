import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { ModeToggle } from '../components/mode-toggle';

function Terms() {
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
          <h1 className="text-3xl font-bold mb-8">Terms of Service</h1>
          
          <div className="prose prose-slate dark:prose-invert max-w-none space-y-6 text-muted-foreground">
            <p>Welcome to SheetBridge. By using our services, you agree to these terms. Please read them carefully.</p>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-2">1. Your Use of Our Services</h2>
              <p>
                You must follow any policies made available to you within the Services. You may use our Services only as permitted by law, including applicable export and re-export control laws and regulations.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-2">2. Google API Services</h2>
              <p>
                Our service allows you to interact with Google Sheets and Drive. You are responsible for any content that you upload, submit, store, send or receive through SheetBridge. You must comply with all Google API Terms of Service.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-2">3. Account Responsibility</h2>
              <p>
                You are responsible for the activity that happens on or through your SheetBridge account. Keep your API keys and session information secure.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-2">4. Service Modifications and Termination</h2>
              <p>
                We are constantly changing and improving our Services. We may add or remove functionalities or features, and we may suspend or stop a Service altogether.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-2">5. Liability for our Services</h2>
              <p>
                TO THE EXTENT PERMITTED BY LAW, SHEETBRIDGE WILL NOT BE RESPONSIBLE FOR LOST PROFITS, REVENUES, OR DATA, FINANCIAL LOSSES OR INDIRECT, SPECIAL, CONSEQUENTIAL, EXEMPLARY, OR PUNITIVE DAMAGES.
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

export default Terms;
