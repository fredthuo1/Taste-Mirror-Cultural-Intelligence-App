import React, { useState } from 'react';
import { Mail, X, RefreshCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface EmailVerificationBannerProps {
  userEmail: string;
  onDismiss: () => void;
}

export const EmailVerificationBanner: React.FC<EmailVerificationBannerProps> = ({ 
  userEmail, 
  onDismiss 
}) => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const { resendVerification } = useAuth();

  const handleResend = async () => {
    setLoading(true);
    setMessage('');
    
    try {
      await resendVerification(userEmail);
      setMessage('Verification email sent! Please check your inbox.');
    } catch (error) {
      setMessage('Failed to send verification email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
      <div className="flex items-start">
        <Mail className="w-5 h-5 text-yellow-600 mt-0.5 mr-3" />
        <div className="flex-1">
          <h3 className="text-sm font-medium text-yellow-800">
            Email Verification Required
          </h3>
          <p className="text-sm text-yellow-700 mt-1">
            Please check your email ({userEmail}) and click the verification link to complete your account setup.
          </p>
          
          {message && (
            <p className={`text-sm mt-2 ${
              message.includes('sent') ? 'text-green-600' : 'text-red-600'
            }`}>
              {message}
            </p>
          )}
          
          <div className="mt-3 flex items-center space-x-4">
            <button
              onClick={handleResend}
              disabled={loading}
              className="text-sm text-yellow-800 hover:text-yellow-900 font-medium flex items-center disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="animate-spin w-4 h-4 border-2 border-yellow-600 border-t-transparent rounded-full mr-1"></div>
                  Sending...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 mr-1" />
                  Resend Email
                </>
              )}
            </button>
          </div>
        </div>
        <button
          onClick={onDismiss}
          className="text-yellow-400 hover:text-yellow-600"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};