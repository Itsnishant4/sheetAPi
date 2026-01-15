import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

function GoogleCallback() {
  const navigate = useNavigate();
  const hasProcessed = useRef(false);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const processOAuth = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');

      if (!code) {
        toast.error('Google authorization failed: No code received');
        navigate('/dashboard', { replace: true });
        return;
      }

      try {
        await axios.post(
          `${API}/google/connect`,
          { 
            auth_code: code,
            redirect_uri: process.env.REACT_APP_GOOGLE_REDIRECT_URI
          },
          { withCredentials: true }
        );

        toast.success('Google account connected successfully!');
        navigate('/dashboard', { replace: true });
      } catch (error) {
        console.error('Google connection failed:', error);
        toast.error(error.response?.data?.detail || 'Failed to connect Google account');
        navigate('/dashboard', { replace: true });
      }
    };

    processOAuth();
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900 mx-auto mb-4"></div>
        <p className="text-lg font-medium text-slate-700">Connecting Google Account...</p>
      </div>
    </div>
  );
}

export default GoogleCallback;
