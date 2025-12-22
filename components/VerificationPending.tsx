
import React, { useState, useEffect } from 'react';
import { Icons } from '../constants';
import { User, UserStatus } from '../types';

interface VerificationPendingProps {
  user: User;
  onVerify: () => void;
  onFail: () => void;
}

const VerificationPending: React.FC<VerificationPendingProps> = ({ user, onVerify, onFail }) => {
  const [status, setStatus] = useState<'pending' | 'verifying' | 'failed' | 'success'>('pending');
  const [countdown, setCountdown] = useState(0);

  const simulateVerificationCheck = () => {
    setStatus('verifying');
    // Simulate a network request to check token validity
    setTimeout(() => {
      // Randomly fail 20% of the time for demo purposes if we wanted, 
      // but usually we want success for the happy path.
      const isSuccess = true; 
      if (isSuccess) {
        setStatus('success');
        setTimeout(onVerify, 1500);
      } else {
        setStatus('failed');
      }
    }, 2000);
  };

  const handleResend = () => {
    setCountdown(30);
    // Logic to trigger backend resend would go here
  };

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
      <div className="max-w-xl w-full">
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
          {/* Header/Banner */}
          <div className="bg-indigo-600 p-8 text-white text-center">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
              <Icons.Shield />
            </div>
            <h1 className="text-2xl font-bold">Verify Your Identity</h1>
            <p className="text-indigo-100 mt-2 opacity-90">Securing the CashFlowAI network</p>
          </div>

          <div className="p-8">
            {/* Domain Detection Box */}
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl mb-8 border border-slate-100">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Detected Company Domain</p>
                <p className="text-lg font-bold text-slate-900">{user.domain}</p>
              </div>
              <div className="px-3 py-1 bg-indigo-100 text-indigo-700 text-xs font-bold rounded-full">
                Corporate Auth
              </div>
            </div>

            {/* Status Stepper */}
            <div className="space-y-6 mb-10">
              <div className="flex items-start gap-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${status !== 'pending' ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
                  {status === 'pending' ? '1' : <Icons.Check />}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Email Sent</h3>
                  <p className="text-xs text-slate-500">Verification link delivered to <span className="font-medium text-slate-700">{user.email}</span></p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  status === 'success' ? 'bg-indigo-600 text-white' : 
                  status === 'verifying' ? 'bg-indigo-400 text-white animate-pulse' : 
                  status === 'failed' ? 'bg-red-500 text-white' : 'bg-slate-200 text-slate-500'
                }`}>
                  {status === 'success' ? <Icons.Check /> : status === 'failed' ? '!' : '2'}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Domain Ownership</h3>
                  <p className="text-xs text-slate-500">
                    {status === 'verifying' ? 'Confirming mapping with organization records...' : 
                     status === 'failed' ? 'Verification failed. Please try again or contact support.' : 
                     status === 'success' ? 'Domain ownership verified successfully.' :
                     'Waiting for you to click the link in your email.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-4">
              {/* Fix: Include 'verifying' status in this block to avoid narrowing issues and ensure the button shows during verification */}
              {status === 'pending' || status === 'failed' || status === 'verifying' ? (
                <button 
                  onClick={simulateVerificationCheck}
                  disabled={status === 'verifying'}
                  className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  {status === 'verifying' ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Verifying...
                    </>
                  ) : 'I have clicked the link'}
                </button>
              ) : status === 'success' ? (
                <div className="w-full py-4 bg-emerald-50 text-emerald-700 border border-emerald-100 font-bold rounded-xl flex items-center justify-center gap-2">
                  <Icons.Check />
                  Identity Verified
                </div>
              ) : null}

              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <button 
                  onClick={handleResend}
                  disabled={countdown > 0}
                  className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 disabled:text-slate-400 transition-colors"
                >
                  {countdown > 0 ? `Resend in ${countdown}s` : 'Resend Email'}
                </button>
                <button 
                  onClick={onFail}
                  className="text-sm font-semibold text-slate-400 hover:text-red-500 transition-colors"
                >
                  Cancel Registration
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 bg-slate-900/5 rounded-2xl p-6 border border-slate-900/5">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Next Step</h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            Once verified, we will map <span className="font-bold text-slate-900">{user.domain}</span> to your existing company records or help you initiate a new compliance workspace.
          </p>
        </div>
      </div>
    </div>
  );
};

export default VerificationPending;
