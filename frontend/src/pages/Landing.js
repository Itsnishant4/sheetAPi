import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { 
  Database, Zap, Shield, Code2, ArrowRight, CheckCircle2, 
  Globe, Sparkles, Github, Twitter
} from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { ModeToggle } from '../components/mode-toggle';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

function Landing() {
  const navigate = useNavigate();
  const [isChecking, setIsChecking] = useState(true);
  const [demoMethod, setDemoMethod] = useState('GET');

  const methods = {
    GET: {
      color: 'text-green-500',
      bg: 'bg-green-500/10',
      code: `// Fetch your spreadsheet data
const res = await fetch('https://sheetbridge.com/api/v1/sheets/demo_7823', {
  headers: { 'X-API-Key': 'sk_live_5f2...a9d' }
});
const { data } = await res.json();`
    },
    POST: {
      color: 'text-blue-500',
      bg: 'bg-blue-500/10',
      code: `// Insert a new row
await fetch('https://sheetbridge.com/api/v1/sheets/demo_7823', {
  method: 'POST',
  headers: { 
    'X-API-Key': 'sk_live_5f2...a9d',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ name: 'New User', email: 'test@io.com' })
});`
    }
  };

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

  const handleLoginSuccess = async (credentialResponse) => {
    try {
      const response = await axios.post(`${API}/auth/session`, {
        session_id: credentialResponse.credential
      }, { withCredentials: true });
      
      if (response.data.user) {
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  if (isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Database className="h-12 w-12 text-orange-500 animate-bounce" />
          <div className="text-lg font-medium text-muted-foreground">Initializing SheetBridge...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors overflow-x-hidden">
      {/* Dynamic Background Elements */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-500/10 rounded-full blur-[120px] animate-pulse-slow"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-amber-500/10 rounded-full blur-[120px] animate-pulse-slow animation-delay-400"></div>
      </div>

      {/* Navbar */}
      <nav className="border-b bg-background/60 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2 group cursor-pointer" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
            <div className="bg-orange-500 rounded-lg p-1.5 group-hover:rotate-12 transition-transform">
              <Database className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">
              SheetBridge
            </h1>
          </div>
          <div className="flex items-center gap-4 lg:gap-8 text-sm font-medium">
            <a href="#features" className="hidden md:block hover:text-orange-500 transition-colors">Features</a>
            <a href="#how-it-works" className="hidden md:block hover:text-orange-500 transition-colors">Method</a>
            <a href="#pricing" className="hidden md:block hover:text-orange-500 transition-colors">Pricing</a>
            <div className="h-6 w-px bg-border hidden md:block"></div>
            <ModeToggle />
            <div className="hidden sm:block">
              <GoogleLogin
                onSuccess={handleLoginSuccess}
                onError={() => console.log('Login Failed')}
                useOneTap
              />
            </div>
          </div>
        </div>
      </nav>

      <main>
        {/* Hero Section */}
        <section className="relative pt-20 pb-16 lg:pt-32 lg:pb-32 px-6">
          <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16">
            <div className="lg:w-1/2 space-y-8 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500/10 border border-orange-500/20 rounded-full text-orange-600 dark:text-orange-400 animate-fade-in">
                <Sparkles className="h-4 w-4" />
                <span className="text-sm font-semibold tracking-wide uppercase">V2.0 Now Live</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.1]">
                Your Sheets,<br />
                <span className="bg-gradient-to-r from-orange-500 via-amber-500 to-orange-400 bg-clip-text text-transparent">Powering your Apps</span>
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto lg:mx-0">
                Transform any Google Sheet into a professional-grade JSON API in seconds. No backend required. Scale with confidence using our robust infrastructure.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-4">
                <GoogleLogin
                  onSuccess={handleLoginSuccess}
                  onError={() => console.log('Login Failed')}
                />
                <Button 
                  data-testid="hero-docs-button"
                  variant="outline"
                  size="lg"
                  onClick={() => navigate('/api-docs')}
                  className="h-[46px] px-8 rounded-md font-bold text-base border-input hover:bg-accent hover:scale-105 transition-all"
                >
                  View Documentation
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
              <div className="flex items-center justify-center lg:justify-start gap-6 pt-4 grayscale opacity-50">
                <Github className="h-6 w-6" />
                <Twitter className="h-6 w-6" />
                <Globe className="h-6 w-6" />
              </div>
            </div>

            <div className="lg:w-1/2 relative">
              <div className="absolute -inset-4 bg-gradient-to-tr from-orange-500/20 to-amber-500/20 rounded-3xl blur-2xl"></div>
              <div className="relative glass-card overflow-hidden rounded-2xl shadow-2xl border border-border animate-float">
                <img 
                  src="https://images.unsplash.com/photo-1765046255517-412341954c4c?crop=entropy&cs=srgb&fm=jpg&q=85" 
                  alt="SheetBridge Interface Illustration"
                  className="w-full h-auto aspect-video object-cover"
                />
                <div className="absolute bottom-0 inset-x-0 h-1/2 bg-gradient-to-t from-background to-transparent pointer-events-none"></div>
                <div className="absolute top-4 right-4 bg-background/80 backdrop-blur p-4 rounded-xl border border-border/50 text-xs font-mono shadow-xl max-w-[200px] animate-pulse-slow">
                  <div className="text-orange-500 mb-1">Status: OK</div>
                  <div className="text-muted-foreground">API Latency: 24ms</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Bento Grid */}
        <section id="features" className="py-24 px-6 bg-muted/30">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16 space-y-4">
              <h2 className="text-3xl md:text-5xl font-bold tracking-tight">Built for modern developers</h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Everything you need to turn spreadsheets into a reliable production-ready backend.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 group relative bg-card h-[300px] border border-border rounded-3xl p-8 hover:shadow-[0_0_40px_-15px_rgba(249,115,22,0.3)] transition-all overflow-hidden">
                <div className="relative z-10 flex flex-col justify-between h-full">
                  <div>
                    <div className="h-12 w-12 bg-orange-500/10 rounded-2xl flex items-center justify-center mb-6">
                      <Zap className="h-6 w-6 text-orange-500" />
                    </div>
                    <h3 className="text-2xl font-bold mb-4">High-Performance APIs</h3>
                    <p className="text-muted-foreground">Global CDN caching ensures your sheet data travels at the speed of light. Sub-10ms response times for repeat queries.</p>
                  </div>
                </div>
                <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-orange-500/[0.03] to-transparent pointer-events-none"></div>
              </div>

              <div className="bg-card h-[300px] border border-border rounded-3xl p-8 hover:shadow-[0_0_40px_-15px_rgba(249,115,22,0.3)] transition-all">
                <div className="h-12 w-12 bg-amber-500/10 rounded-2xl flex items-center justify-center mb-6">
                  <Shield className="h-6 w-6 text-amber-500" />
                </div>
                <h3 className="text-2xl font-bold mb-4">Secure & Encrypted</h3>
                <p className="text-muted-foreground">Every endpoint is protected by unique API keys and industry-standard Auth.</p>
              </div>

              <div className="bg-card h-[300px] border border-border rounded-3xl p-8 hover:shadow-[0_0_40px_-15px_rgba(249,115,22,0.3)] transition-all">
                <div className="h-12 w-12 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-6">
                  <Code2 className="h-6 w-6 text-blue-500" />
                </div>
                <h3 className="text-2xl font-bold mb-4">Developer First</h3>
                <p className="text-muted-foreground">Auto-generated Swagger documentation for every sheet you create.</p>
              </div>

              <div className="md:col-span-2 bg-primary text-primary-foreground h-[300px] border border-primary/20 rounded-3xl p-8 hover:scale-[1.01] transition-transform flex flex-col lg:flex-row items-center gap-8 overflow-hidden">
                <div className="lg:w-1/2">
                  <h3 className="text-2xl font-bold mb-4">Full CRUD Support</h3>
                  <p className="text-primary-foreground/80 leading-relaxed">Not just reading. POST new rows, UPDATE values, and DELETE entries directly through our RESTful endpoints.</p>
                </div>
                <div className="lg:w-1/2 h-full opacity-20">
                   <div className="grid grid-cols-4 gap-2 h-full transform rotate-12">
                     {[...Array(16)].map((_, i) => (
                       <div key={i} className="bg-white rounded h-20 w-full animate-pulse" style={{animationDelay: `${i * 0.1}s`}}></div>
                     ))}
                   </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Demo Section */}
        <section className="py-24 px-6 bg-muted/20">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">Powerful API. Zero Effort.</h2>
              <p className="text-muted-foreground text-lg">See your credentials and code side-by-side.</p>
            </div>
            <div className="flex flex-col lg:flex-row gap-8 items-stretch">
              {/* Mock Dashboard Card */}
              <div className="lg:w-1/3 bg-card border border-border rounded-3xl p-8 flex flex-col justify-between shadow-xl">
                <div>
                  <div className="flex items-center gap-3 mb-8">
                    <div className="h-10 w-10 rounded-full bg-orange-500/10 flex items-center justify-center">
                      <Database className="h-5 w-5 text-orange-500" />
                    </div>
                    <div>
                      <h4 className="font-bold">Production Sheet</h4>
                      <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Project: Inventory_V2</p>
                    </div>
                  </div>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="text-[10px] font-bold uppercase text-muted-foreground mb-1 block">API Endpoint</label>
                      <div className="bg-muted px-3 py-2 rounded-lg text-xs font-mono truncate border border-border/50">
                        api/v1/sheets/demo_7823
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-muted-foreground mb-1 block">Secret API Key</label>
                      <div className="bg-muted px-3 py-2 rounded-lg text-xs font-mono border border-border/50 flex justify-between items-center group cursor-pointer">
                        <span className="truncate pr-2">sk_live_5f2...a9d</span>
                        <div className="h-4 w-4 bg-orange-500/20 rounded flex items-center justify-center">
                          <Shield className="h-3 w-3 text-orange-500" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-12 pt-8 border-t border-dashed border-border">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="text-muted-foreground">Monthly Usage</span>
                    <span className="font-bold">84%</span>
                  </div>
                  <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-orange-500 w-[84%]"></div>
                  </div>
                </div>
              </div>

              {/* Interactive Code Explorer */}
              <div className="lg:w-2/3 bg-slate-950 rounded-3xl p-1 border border-white/10 shadow-2xl relative overflow-hidden">
                <div className="bg-slate-900/50 border-b border-white/5 py-4 px-8 flex justify-between items-center">
                  <div className="flex gap-4">
                    {Object.keys(methods).map((m) => (
                      <button 
                        key={m}
                        onClick={() => setDemoMethod(m)}
                        className={`text-xs font-bold px-3 py-1 rounded-full transition-all ${demoMethod === m ? `${methods[m].bg} ${methods[m].color}` : 'text-white/40 hover:text-white'}`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-1.5">
                    <div className="h-2.5 w-2.5 rounded-full bg-white/10"></div>
                    <div className="h-2.5 w-2.5 rounded-full bg-white/10"></div>
                  </div>
                </div>
                <div className="p-8">
                  <SyntaxHighlighter 
                    language="javascript" 
                    style={vscDarkPlus} 
                    customStyle={{ background: 'transparent', padding: 0, fontSize: '14px', lineHeight: '1.6' }}
                  >
                    {methods[demoMethod].code}
                  </SyntaxHighlighter>
                </div>
                {/* Visual Accent */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/5 blur-[100px] pointer-events-none"></div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works Steps Section */}
        <section id="how-it-works" className="py-24 px-6">
          <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16">
            <div className="lg:w-1/2 space-y-12">
              <h2 className="text-3xl md:text-5xl font-bold tracking-tight">From Spreadsheet to API in three simple steps.</h2>
              <div className="space-y-8">
                {[
                  { step: "01", title: "Connect Google Account", desc: "Securely link your account with one-click OAuth." },
                  { step: "02", title: "Select & Configure", desc: "Choose your sheet and define which columns to expose as API fields." },
                  { step: "03", title: "Build Boldly", desc: "Use your new REST endpoint URL and API key in your code." }
                ].map((item, i) => (
                  <div key={i} className="flex gap-6 group">
                    <div className="text-4xl font-black text-muted transition-colors group-hover:text-orange-500/20">{item.step}</div>
                    <div>
                      <h4 className="text-xl font-bold mb-2">{item.title}</h4>
                      <p className="text-muted-foreground leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:w-1/2 w-full">
              <div className="bg-slate-950 rounded-2xl shadow-3xl p-1 border border-white/10 overflow-hidden transform lg:rotate-2 hover:rotate-0 transition-transform duration-500">
                <div className="bg-slate-900 border-b border-white/5 py-3 px-6 flex justify-between items-center text-xs text-white/40 font-mono">
                  <div className="flex gap-2">
                    <div className="h-3 w-3 rounded-full bg-red-500/20"></div>
                    <div className="h-3 w-3 rounded-full bg-yellow-500/20"></div>
                    <div className="h-3 w-3 rounded-full bg-green-500/20"></div>
                  </div>
                  <span>request.js</span>
                </div>
                <div className="p-4">
                  <SyntaxHighlighter language="javascript" style={vscDarkPlus} customStyle={{ background: 'transparent', padding: 0 }}>
                    {`const res = await fetch('https://sheetbridge.com/api/v1/sheets/YOUR_ID', {
  headers: { 'X-API-Key': 'YOUR_KEY' }
});`}
                  </SyntaxHighlighter>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Social Proof Stats */}
        <section className="py-20 border-y border-border bg-muted/10">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
            {[
              { val: "500k+", label: "API Requests/Mo" },
              { val: "2.4k", label: "Active Project" },
              { val: "99.99%", label: "System Uptime" },
              { val: "< 50ms", label: "Avg. Latency" }
            ].map((stat, i) => (
              <div key={i}>
                <div className="text-3xl md:text-5xl font-black mb-2 bg-gradient-to-b from-foreground to-muted-foreground bg-clip-text text-transparent">{stat.val}</div>
                <div className="text-sm font-semibold text-orange-500 uppercase tracking-widest">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="py-24 px-6 relative">
          <div className="max-w-7xl mx-auto flex flex-col items-center">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-center mb-16">Simple, Developer-focused pricing</h2>
            <div className="w-full max-w-[400px] group relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-orange-500 to-amber-500 rounded-3xl blur opacity-25 group-hover:opacity-50 transition"></div>
              <div className="relative bg-card border-border border rounded-3xl p-10 flex flex-col items-center gap-8">
                <div className="text-center">
                  <h4 className="text-sm font-bold text-orange-500 uppercase tracking-widest mb-4">Free Beta Plan</h4>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold">$</span>
                    <span className="text-7xl font-black">0</span>
                    <span className="text-muted-foreground">/mo</span>
                  </div>
                </div>
                <div className="space-y-4 w-full">
                  {[
                    "Unlimted API Requests",
                    "Unlimited Spreadsheet Connections",
                    "Full CRUD API Access",
                    "Global Edge Caching",
                    "Auto-generated API Docs"
                  ].map((feature, i) => (
                    <div key={i} className="flex gap-3 items-center text-sm">
                      <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
                <div className="w-full">
                  <GoogleLogin
                    onSuccess={handleLoginSuccess}
                    onError={() => console.log('Login Failed')}
                  />
                  <p className="text-[10px] text-center text-muted-foreground mt-4 uppercase font-bold tracking-tighter italic opacity-50">Experimental Beta Access Only</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-24 px-6 max-w-7xl mx-auto">
          <div className="bg-primary text-primary-foreground rounded-[40px] p-12 lg:p-24 text-center flex flex-col items-center gap-10 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full -ml-32 -mb-32"></div>
            
            <h2 className="text-4xl md:text-6xl font-black max-w-3xl leading-[1.1]">Join the future of spreadsheet workflows.</h2>
            <p className="text-xl text-primary-foreground/70 max-w-2xl mx-auto font-medium">
              Start building professional applications powered by the data your team already understands.
            </p>
            <div className="flex flex-col items-center gap-6">
              <GoogleLogin
                onSuccess={handleLoginSuccess}
                onError={() => console.log('Login Failed')}
              />
              <div className="flex items-center gap-2 text-primary-foreground/50 text-xs font-semibold uppercase tracking-widest">
                <Database className="h-4 w-4" />
                Trusted by 2,000+ Developers
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t bg-muted/50 mt-24">
        <div className="max-w-7xl mx-auto px-6 py-20">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-12 lg:gap-8">
            <div className="col-span-2 space-y-6">
              <div className="flex items-center gap-2">
                <div className="bg-orange-500 rounded-lg p-1">
                  <Database className="h-5 w-5 text-white" />
                </div>
                <h1 className="text-xl font-extrabold tracking-tight">SheetBridge</h1>
              </div>
              <p className="text-muted-foreground text-sm max-w-[280px] leading-relaxed">
                Empowering teams to ship faster by using spreadsheets as a database. Built for the modern web.
              </p>
            </div>
            
            <div className="space-y-6">
              <h5 className="font-bold text-sm uppercase tracking-widest">Product</h5>
              <ul className="space-y-4 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-orange-500 transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-orange-500 transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-orange-500 transition-colors">Roadmap</a></li>
              </ul>
            </div>

            <div className="space-y-6">
              <h5 className="font-bold text-sm uppercase tracking-widest">Docs</h5>
              <ul className="space-y-4 text-sm text-muted-foreground">
                <li><Link to="/api-docs" className="hover:text-orange-500 transition-colors">Getting Started</Link></li>
                <li><Link to="/api-docs" className="hover:text-orange-500 transition-colors">API Reference</Link></li>
              </ul>
            </div>

            <div className="space-y-6">
              <h5 className="font-bold text-sm uppercase tracking-widest">Legal</h5>
              <ul className="space-y-4 text-sm text-muted-foreground">
                <li><Link to="/privacy" className="hover:text-orange-500 transition-colors">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-orange-500 transition-colors">Terms of Service</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="mt-20 pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-muted-foreground text-xs font-medium uppercase tracking-widest">
              © 2025 SheetBridge. All rights reserved.
            </p>
            <div className="flex gap-6 opacity-60">
              <Github className="h-5 w-5 hover:text-orange-500 cursor-pointer" />
              <Twitter className="h-5 w-5 hover:text-orange-500 cursor-pointer" />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Landing;