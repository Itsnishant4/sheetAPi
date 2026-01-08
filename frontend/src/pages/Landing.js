import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Database, Zap, Shield, Code2 } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

function Landing() {
  const navigate = useNavigate();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        await axios.get(`${API}/auth/me`, { withCredentials: true });
        navigate('/dashboard', { replace: true });
      } catch (error) {
        setIsChecking(false);
      }
    };
    checkAuth();
  }, [navigate]);

  const handleLogin = () => {
    const redirectUrl = window.location.origin + '/dashboard';
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  if (isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-lg font-medium text-slate-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <nav className="border-b bg-white/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Database className="h-8 w-8 text-orange-500" />
            <h1 className="text-2xl font-bold tracking-tight">SheetBridge</h1>
          </div>
          <Button 
            data-testid="nav-login-button"
            onClick={handleLogin} 
            className="bg-slate-900 hover:bg-slate-800 text-white h-10 px-6 rounded-md font-medium transition-all shadow-sm hover:shadow-md"
          >
            Sign In
          </Button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-16 lg:py-24">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
          <div className="md:col-span-7 space-y-8">
            <div className="inline-block px-4 py-2 bg-orange-500/10 border border-orange-500/20 rounded-full mb-4">
              <span className="text-sm font-medium text-orange-600">API-First Google Sheets</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
              Turn Google Sheets into powerful APIs
            </h1>
            <p className="text-lg text-slate-600 leading-relaxed max-w-2xl">
              Create, manage, and query Google Sheets with a single REST API. No complex setup, no OAuth headaches. Just simple, powerful spreadsheet APIs.
            </p>
            <div className="flex gap-4">
              <Button 
                data-testid="hero-get-started-button"
                onClick={handleLogin}
                size="lg"
                className="bg-orange-500 hover:bg-orange-600 text-white h-12 px-8 rounded-md font-semibold text-base transition-all shadow-md hover:shadow-lg"
              >
                Get Started Free
              </Button>
              <Button 
                data-testid="hero-docs-button"
                variant="outline"
                size="lg"
                onClick={() => navigate('/api-docs')}
                className="border-slate-300 hover:bg-slate-100 h-12 px-8 rounded-md font-medium text-base"
              >
                View Docs
              </Button>
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-orange-500/20 to-amber-500/20 rounded-2xl blur-3xl"></div>
              <img 
                src="https://images.unsplash.com/photo-1765046255517-412341954c4c?crop=entropy&cs=srgb&fm=jpg&q=85" 
                alt="Abstract data flow"
                className="relative rounded-2xl shadow-2xl border border-slate-200/50"
              />
            </div>
          </div>
        </div>

        <div className="mt-24 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Zap, title: "Lightning Fast", desc: "Sub-500ms API responses" },
            { icon: Shield, title: "Secure by Default", desc: "API key authentication" },
            { icon: Code2, title: "One Endpoint", desc: "GET, POST, PUT, DELETE" },
            { icon: Database, title: "Real-time Sync", desc: "Always up to date" }
          ].map((feature, i) => (
            <div key={i} className="bg-white/60 backdrop-blur-sm border border-slate-200 rounded-xl p-6 hover:shadow-lg transition-shadow">
              <feature.icon className="h-10 w-10 text-orange-500 mb-4" />
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-slate-600">{feature.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-24 bg-slate-900 text-white rounded-2xl p-12 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to build something amazing?</h2>
          <p className="text-lg text-slate-300 mb-8 max-w-2xl mx-auto">
            Join developers using SheetBridge to power their applications with Google Sheets.
          </p>
          <Button 
            data-testid="cta-get-started-button"
            onClick={handleLogin}
            size="lg"
            className="bg-orange-500 hover:bg-orange-600 text-white h-12 px-8 rounded-md font-semibold text-base transition-all shadow-md hover:shadow-lg"
          >
            Start Building Now
          </Button>
        </div>
      </main>

      <footer className="border-t bg-white/50 backdrop-blur-sm mt-24">
        <div className="max-w-7xl mx-auto px-6 py-8 text-center text-sm text-slate-600">
          <p>© 2025 SheetBridge. Built with ❤️ on Emergent.</p>
        </div>
      </footer>
    </div>
  );
}

export default Landing;