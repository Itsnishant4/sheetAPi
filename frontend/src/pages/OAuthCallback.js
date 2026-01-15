import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

function OAuthCallback() {
  const navigate = useNavigate();
  const hasProcessed = useRef(false);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const processOAuth = () => {
      // Parse the hash fragment
      const fragmentString = window.location.hash.substring(1);
      const params = {};
      const regex = /([^&=]+)=([^&]*)/g;
      let m;
      
      while ((m = regex.exec(fragmentString))) {
        params[decodeURIComponent(m[1])] = decodeURIComponent(m[2]);
      }

      if (Object.keys(params).length > 0 && params['access_token']) {
        // Verify state to prevent CSRF
        const storedState = localStorage.getItem('oauth_state');
        if (params['state'] && params['state'] !== storedState) {
            console.error('State mismatch. Possible CSRF attack.');
            toast.error('Security verification failed. Please try again.');
            navigate('/dashboard', { replace: true });
            return;
        }

        // Store token and verification info
        localStorage.setItem('google_access_token', params['access_token']);
        // Optional: Store expiration or other metadata if needed
        // localStorage.setItem('google_token_expires_in', params['expires_in']);
        // localStorage.setItem('google_token_scope', params['scope']);

        // Clean up state
        localStorage.removeItem('oauth_state');

        toast.success('Google account connected successfully!');
        navigate('/dashboard', { replace: true });
      } else if (params['error']) {
         console.error('OAuth error:', params['error']);
         toast.error('Failed to connect Google account');
         navigate('/dashboard', { replace: true });
      } else {
        // No params found, redirect to dashboard
        navigate('/dashboard', { replace: true });
      }
    };

    processOAuth();
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-lg font-medium text-muted-foreground">Finalizing connection...</p>
      </div>
    </div>
  );
}

export default OAuthCallback;
