import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import { authService } from '../services/authService';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [status, setStatus] = useState('verifying');
  const [message, setMessage] = useState('Verifying your email address...');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Verification token is missing.');
      return;
    }

    authService
      .verifyEmail(token)
      .then((res) => {
        setStatus('success');
        setMessage(res.message || 'Email verified successfully.');
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.message || 'Invalid or expired verification link.');
      });
  }, [token]);

  return (
    <AuthLayout title="Email Verification" subtitle="Confirming your Skenetic Social AI account.">
      <div className="flex flex-col items-center py-6 text-center">
        {status === 'verifying' && (
          <>
            <Loader2 className="h-10 w-10 animate-spin text-navy-900" />
            <p className="mt-4 text-sm text-slate-600">{message}</p>
          </>
        )}

        {status === 'success' && (
          <>
            <CheckCircle2 className="h-12 w-12 text-emerald-600" />
            <p className="mt-4 text-sm font-medium text-slate-700">{message}</p>
            <Link to="/dashboard" className="btn-primary mt-6">
              Go to Dashboard
            </Link>
          </>
        )}

        {status === 'error' && (
          <>
            <AlertCircle className="h-12 w-12 text-red-600" />
            <p className="mt-4 text-sm font-medium text-red-700">{message}</p>
            <Link to="/login" className="btn-primary mt-6">
              Return to Sign In
            </Link>
          </>
        )}
      </div>
    </AuthLayout>
  );
}
