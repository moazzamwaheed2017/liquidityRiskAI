import React, { useState, useMemo } from 'react';
import { UserRole, UserStatus } from '../types';
import { FREE_EMAIL_DOMAINS, Icons } from '../constants';

interface SignupFlowProps {
  onSuccess: (userData: any) => void;
}

const SignupFlow: React.FC<SignupFlowProps> = ({ onSuccess }) => {
  const [mode, setMode] = useState<'signup' | 'login'>('signup');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    role: UserRole.ADMIN
  });
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordStrength = useMemo(() => {
    const pwd = formData.password;
    if (!pwd) return { score: 0, label: '', color: 'bg-slate-200' };

    let score = 0;
    if (pwd.length > 6) score += 1;
    if (pwd.length > 10) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

    if (score <= 2) return { score, label: 'Weak', color: 'bg-red-500' };
    if (score <= 3) return { score, label: 'Fair', color: 'bg-amber-500' };
    if (score <= 4) return { score, label: 'Good', color: 'bg-blue-500' };
    return { score, label: 'Strong', color: 'bg-emerald-500' };
  }, [formData.password]);

  const validateBankEmail = (email: string) => {
    const domain = email.split('@')[1];
    if (!domain) return false;
    // Accept bank domains and corporate emails
    const validDomains = ['bank', 'financial', 'trust', 'capital', 'credit'];
    return !FREE_EMAIL_DOMAINS.includes(domain.toLowerCase()) || 
           validDomains.some(v => domain.toLowerCase().includes(v));
  };

  const handleSignup = async () => {
    if (!formData.fullName || !formData.email || !formData.password) {
      setError('All fields are required.');
      return;
    }

    if (!validateBankEmail(formData.email)) {
      setError('Please use a bank or corporate email address for security.');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setIsSubmitting(true);
    const domain = formData.email.split('@')[1];

    // Simulate API call
    setTimeout(() => {
      const newUser = {
        id: Math.random().toString(36).substr(2, 9),
        ...formData,
        domain,
        status: UserStatus.PENDING,
        createdAt: new Date().toISOString()
      };
      // For demo purposes, we save the "user database" in local storage
      const users = JSON.parse(localStorage.getItem('cashflow_users_db') || '[]');
      users.push({ email: formData.email, password: formData.password, data: newUser });
      localStorage.setItem('cashflow_users_db', JSON.stringify(users));
      
      setIsSubmitting(false);
      onSuccess(newUser);
    }, 1500);
  };

  const handleLogin = async () => {
    if (!formData.email || !formData.password) {
      setError('Email and password are required.');
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      const users = JSON.parse(localStorage.getItem('cashflow_users_db') || '[]');
      const foundUser = users.find((u: any) => u.email === formData.email && u.password === formData.password);
      
      if (foundUser) {
        setIsSubmitting(false);
        onSuccess(foundUser.data);
      } else {
        setError('Invalid email or password. Are you sure you have an account?');
        setIsSubmitting(false);
      }
    }, 1200);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (mode === 'signup') {
      handleSignup();
    } else {
      handleLogin();
    }
  };

  const toggleMode = () => {
    setMode(mode === 'signup' ? 'login' : 'signup');
    setError(null);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl text-white mb-6 shadow-xl">
            <Icons.Chart />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">CashFlowAI</h1>
          <p className="mt-2 text-slate-600">Intelligent Liquidity Risk Prediction for Banks</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
          <div className="mb-8">
            <h2 className="text-xl font-bold text-slate-900">
              {mode === 'signup' ? 'Bank Officer Registration' : 'Welcome Back'}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {mode === 'signup' ? 'Join your bank\'s liquidity risk management workspace.' : 'Sign in to access risk predictions and portfolio insights.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {mode === 'signup' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="Jane Smith"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Bank/Corporate Email</label>
              <input
                type="email"
                required
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="jane@yourbank.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
              {mode === 'signup' && (
                <p className="mt-1.5 text-xs text-slate-400 flex items-center gap-1">
                  <Icons.Lock /> Must be a bank or corporate domain
                </p>
              )}
            </div>

            <div className="relative">
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input
                type="password"
                required
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
              
              {/* Password Strength Indicator (only for signup) */}
              {mode === 'signup' && (
                <div className="mt-2">
                  <div className="flex gap-1 h-1.5 mb-1.5">
                    {[1, 2, 3, 4, 5].map((idx) => (
                      <div
                        key={idx}
                        className={`flex-1 rounded-full transition-all duration-300 ${
                          idx <= passwordStrength.score ? passwordStrength.color : 'bg-slate-100'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex justify-between items-center px-0.5">
                     <p className="text-[10px] text-slate-400 font-medium">8+ characters recommended</p>
                     {formData.password && (
                       <p className={`text-[10px] font-bold uppercase tracking-wider ${passwordStrength.color.replace('bg-', 'text-')}`}>
                         {passwordStrength.label}
                       </p>
                     )}
                  </div>
                </div>
              )}
            </div>

            {mode === 'signup' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Bank Role</label>
                <select
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                >
                  {Object.values(UserRole).map((role) => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>
              </div>
            )}

            {error && (
              <div className="p-3 bg-red-50 border border-red-100 rounded-lg text-red-600 text-sm font-medium animate-in fade-in zoom-in-95 duration-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-4 rounded-lg font-bold text-white transition-all transform active:scale-[0.98] ${
                isSubmitting ? 'bg-blue-400' : 'bg-blue-600 hover:bg-blue-700 shadow-lg hover:shadow-blue-500/30'
              }`}
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center gap-2">
                   <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                   {mode === 'signup' ? 'Creating Account...' : 'Signing In...'}
                </div>
              ) : mode === 'signup' ? 'Continue to Verification' : 'Sign In'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <button 
              onClick={toggleMode}
              className="text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors"
            >
              {mode === 'signup' ? 'Already have an account? Log in' : "Don't have an account? Sign up"}
            </button>
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            By continuing, you agree to our <a href="#" className="underline hover:text-blue-500">Terms of Service</a> and <a href="#" className="underline hover:text-blue-500">Security Protocols</a>.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignupFlow;