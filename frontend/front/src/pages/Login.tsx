import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Mail, Lock, ShieldCheck, Users, DollarSign, Sparkles, TrendingUp, CheckCircle2 } from 'lucide-react';
import Logo from '../components/ui/Logo';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginSchemaType = z.infer<typeof loginSchema>;

export const Login: React.FC = () => {
  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginSchemaType>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginSchemaType) => {
    try {
      await login(data.email, data.password);
      toast.success('Logged in successfully!');
      
      const cached = localStorage.getItem('factoryflow_user');
      if (cached) {
        const user = JSON.parse(cached);
        if (user.role === 'Employee') {
          navigate('/employee-panel');
        } else {
          navigate('/');
        }
      } else {
        navigate('/');
      }
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Invalid email or password.';
      toast.error(errMsg);
    }
  };

  const handleAutofill = (email: string, password: string) => {
    setValue('email', email, { shouldValidate: true });
    setValue('password', password, { shouldValidate: true });
    toast.success(`Selected credentials for ${email.split('@')[0]}`);
  };

  return (
    <div 
      className="min-h-screen text-white flex relative overflow-hidden font-sans"
      style={{ background: 'linear-gradient(135deg, #020617 0%, #0B1120 50%, #111827 100%)' }}
    >
      {/* Dynamic scrolling background grids & fog layers */}
      <div className="absolute inset-0 futuristic-grid opacity-30 pointer-events-none z-0" />
      <div className="absolute inset-0 fog-layer-1 pointer-events-none z-0" />
      <div className="absolute inset-0 fog-layer-2 pointer-events-none z-0" />
      <div className="absolute top-[-15%] left-[-15%] w-[60%] h-[60%] rounded-full bg-blue-600/10 blur-[160px] pointer-events-none" />
      <div className="absolute bottom-[-15%] right-[-15%] w-[60%] h-[60%] rounded-full bg-cyan-500/10 blur-[160px] pointer-events-none" />

      {/* Main Split Layout */}
      <div className="w-full flex z-10 flex-col lg:flex-row">
        
        {/* Left Panel: Slogans, badges, and dashboard widgets */}
        <div className="w-full lg:w-[55%] p-8 sm:p-12 xl:p-16 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/5 relative">
          
          {/* Header logo area */}
          <div className="flex items-center gap-3 mb-10">
            <Logo size={36} className="filter drop-shadow-[0_0_10px_rgba(6,182,212,0.3)]" />
            <span className="font-display font-bold text-2xl tracking-wider bg-gradient-to-r from-white to-slate-350 bg-clip-text text-transparent">
              FactoryFlow
            </span>
            <span className="px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-[9px] font-bold text-blue-400 uppercase tracking-widest">
              AI Powered
            </span>
          </div>

          {/* Slogan & Badges */}
          <div className="max-w-2xl">
            <h1 className="text-4xl sm:text-5xl font-extrabold font-display leading-tight mb-4 tracking-tight">
              Real-Time <br />
              <span className="text-gradient">Workforce Intelligence</span>
            </h1>
            
            <p className="text-slate-400 text-sm sm:text-base leading-relaxed mb-6 max-w-xl">
              Track attendance, automate payroll, monitor employee shifts, and manage factory operations from one intelligent platform.
            </p>

            {/* Checkmark badges */}
            <div className="grid grid-cols-2 gap-3 mb-10 max-w-lg">
              <div className="flex items-center gap-2.5 text-xs text-slate-300 font-semibold bg-white/[0.02] border border-white/[0.04] p-2.5 rounded-xl">
                <CheckCircle2 className="w-4.5 h-4.5 text-cyan-400 shrink-0" />
                AI Payroll
              </div>
              <div className="flex items-center gap-2.5 text-xs text-slate-300 font-semibold bg-white/[0.02] border border-white/[0.04] p-2.5 rounded-xl">
                <CheckCircle2 className="w-4.5 h-4.5 text-cyan-400 shrink-0" />
                Shift Automation
              </div>
              <div className="flex items-center gap-2.5 text-xs text-slate-300 font-semibold bg-white/[0.02] border border-white/[0.04] p-2.5 rounded-xl">
                <CheckCircle2 className="w-4.5 h-4.5 text-cyan-400 shrink-0" />
                Real-Time Tracking
              </div>
              <div className="flex items-center gap-2.5 text-xs text-slate-300 font-semibold bg-white/[0.02] border border-white/[0.04] p-2.5 rounded-xl">
                <CheckCircle2 className="w-4.5 h-4.5 text-cyan-400 shrink-0" />
                Enterprise Security
              </div>
            </div>
          </div>

          {/* Floating UI Widgets Showcase */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-auto">
            {/* Widget 1: Attendance Analytics */}
            <div className="glass-panel glowing-glow-border p-4.5 rounded-2xl animate-float">
              <div className="flex items-center justify-between mb-3.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Attendance Rate</span>
                <Users className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="flex items-center gap-4">
                <div className="relative flex items-center justify-center">
                  <svg className="w-12 h-12 transform -rotate-90">
                    <circle cx="24" cy="24" r="20" className="stroke-slate-800" strokeWidth="4" fill="transparent" />
                    <circle 
                      cx="24" 
                      cy="24" 
                      r="20" 
                      className="stroke-cyan-400" 
                      strokeWidth="4" 
                      fill="transparent" 
                      strokeDasharray={2 * Math.PI * 20}
                      strokeDashoffset={2 * Math.PI * 20 * (1 - 0.968)}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="absolute text-[9px] font-extrabold text-cyan-400 font-display">96.8%</span>
                </div>
                <div>
                  <div className="text-base font-extrabold font-display">291 / 300 Active</div>
                  <div className="text-[9px] text-emerald-400 font-bold flex items-center gap-0.5 mt-0.5">
                    <TrendingUp className="w-2.5 h-2.5" />
                    +3.2% vs yesterday
                  </div>
                </div>
              </div>
            </div>

            {/* Widget 2: Payroll automation metrics */}
            <div className="glass-panel glowing-glow-border p-4.5 rounded-2xl animate-float-reverse">
              <div className="flex items-center justify-between mb-3.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">AI Payroll Sync</span>
                <DollarSign className="w-4 h-4 text-blue-400" />
              </div>
              <div className="flex flex-col justify-between h-[48px]">
                <div>
                  <div className="text-xs font-extrabold text-slate-200">Batch #48B calculated</div>
                  <div className="text-[9px] text-slate-500 mt-0.5">Calculations completed: 98.7%</div>
                </div>
                <div className="w-full bg-slate-900 border border-white/5 h-1.5 rounded-full overflow-hidden mt-1.5">
                  <div className="bg-gradient-to-r from-blue-500 to-cyan-400 h-full rounded-full w-[85%] animate-pulse" />
                </div>
              </div>
            </div>

            {/* Widget 3: AI Insights */}
            <div className="col-span-1 sm:col-span-2 glass-panel glowing-glow-border p-4.5 rounded-2xl flex gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0">
                <Sparkles className="w-4.5 h-4.5 text-blue-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Cognitive Insights</div>
                <p className="text-slate-300 text-xs mt-1 leading-relaxed">
                  Peak productivity observed on Assembly Line 2. Shift occupancy optimized at 94%.
                </p>
              </div>
            </div>

            {/* Widget 4: Productivity Graph */}
            <div className="col-span-1 sm:col-span-2 glass-panel glowing-glow-border p-4.5 rounded-2xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Factory Load & Efficiency</span>
                <span className="text-xs font-bold text-cyan-400 font-display">98.4% Capacity</span>
              </div>
              {/* Mini SVG graph */}
              <svg className="w-full h-10 overflow-visible mt-2" viewBox="0 0 300 40">
                <defs>
                  <linearGradient id="widget-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M0 35 Q30 15 60 25 T120 10 T180 30 T240 15 T300 10 L300 40 L0 40 Z" fill="url(#widget-grad)" />
                <path d="M0 35 Q30 15 60 25 T120 10 T180 30 T240 15 T300 10" fill="none" stroke="#06b6d4" strokeWidth="2" strokeLinecap="round" />
                <circle cx="300" cy="10" r="3" fill="#06b6d4" />
                <circle cx="300" cy="10" r="6" fill="none" stroke="#06b6d4" strokeWidth="1.5" className="animate-ping" />
              </svg>
            </div>
          </div>

          <div className="text-xs text-slate-500 mt-12 flex justify-between border-t border-white/5 pt-6">
            <span>© 2026 FactoryFlow. All rights reserved.</span>
            <div className="flex gap-4">
              <a href="#" className="hover:text-slate-350 transition-colors">Security</a>
              <a href="#" className="hover:text-slate-350 transition-colors">Privacy</a>
            </div>
          </div>
        </div>

        {/* Right Panel: Glowing Glassmorphism Card */}
        <div className="w-full lg:w-[45%] p-6 sm:p-12 xl:p-16 flex flex-col justify-center bg-slate-950/20 backdrop-blur-md relative">
          
          <div className="max-w-md w-full mx-auto">
            {/* Transparent glowing glass card */}
            <div className="glass-panel glowing-glow-border p-8 md:p-10 rounded-3xl border border-white/5 shadow-2xl relative">
              <h2 className="text-3xl font-extrabold font-display text-white mb-2 tracking-tight">
                Welcome Back!
              </h2>
              <p className="text-slate-400 text-xs mb-8">
                Don't have a company account?{' '}
                <Link to="/register" className="text-blue-400 hover:text-blue-300 font-bold underline transition-colors">
                  Register here.
                </Link>
              </p>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="name@company.com"
                  icon={<Mail className="w-4 h-4 text-slate-450" />}
                  error={errors.email?.message}
                  disabled={isSubmitting}
                  className="bg-slate-950/50 border-white/5 focus:border-blue-500 focus:ring-blue-500/20 text-slate-200"
                  {...register('email')}
                />

                <Input
                  label="Password"
                  type="password"
                  placeholder="••••••••"
                  icon={<Lock className="w-4 h-4 text-slate-455" />}
                  error={errors.password?.message}
                  disabled={isSubmitting}
                  className="bg-slate-950/50 border-white/5 focus:border-blue-500 focus:ring-blue-500/20 text-slate-200"
                  {...register('password')}
                />

                <div className="flex items-center justify-between text-xs mt-2">
                  <label className="flex items-center gap-2 text-slate-400 cursor-pointer hover:text-slate-200 transition-colors">
                    <input 
                      type="checkbox" 
                      className="rounded border-slate-800 bg-slate-900/80 text-blue-600 focus:ring-blue-500/20 focus:ring-offset-0 w-4 h-4" 
                    />
                    Remember me
                  </label>
                  <a href="#" className="text-blue-400 hover:text-blue-300 font-semibold transition-colors">
                    Forgot password?
                  </a>
                </div>

                <div className="space-y-3 pt-4">
                  {/* Premium gradient blue glow button */}
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    loading={isSubmitting}
                    glow
                    className="w-full font-bold py-3.5 text-sm bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 border-0 rounded-xl shadow-lg shadow-blue-550/20 hover:shadow-cyan-500/30 transition-all cursor-pointer hover:scale-[1.01]"
                  >
                    Sign In to Dashboard
                  </Button>

                  {/* Social Login option */}
                  <button 
                    type="button" 
                    className="w-full flex items-center justify-center gap-2.5 py-3 border border-white/5 rounded-xl hover:bg-white/[0.02] active:bg-white/[0.05] text-slate-200 text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <svg className="w-4 h-4 text-slate-300" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.114-6.887 4.114-4.68 0-8.487-3.874-8.487-8.52S7.56 1.474 12.24 1.474c2.25 0 4.152.887 5.568 2.222l3.225-3.225C18.87.696 15.795 0 12.24 0 5.58 0 0 5.373 0 12s5.58 12 12.24 12c6.36 0 12.24-4.545 12.24-12 0-.818-.082-1.425-.2-1.715H12.24z"/>
                    </svg>
                    Sign in with Google
                  </button>
                </div>
              </form>

              {/* Demo Credentials Section inside the card */}
              <div className="mt-8 pt-6 border-t border-white/5 w-full text-center">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-3.5 flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-blue-400" />
                  Quick Demo Credentials
                </h4>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleAutofill('admin@factoryflow.com', 'password')}
                    className="bg-slate-900/30 hover:bg-slate-900/80 p-2.5 rounded-xl border border-white/5 hover:border-blue-500/30 text-left transition-all group cursor-pointer"
                  >
                    <span className="block text-[10px] font-extrabold text-slate-300 group-hover:text-blue-400 transition-colors">Admin</span>
                    <span className="block text-[8px] text-slate-500 truncate mt-0.5">admin@factoryflow.com</span>
                    <span className="block text-[8px] text-blue-500/50 group-hover:text-cyan-400/80 font-mono mt-1 transition-colors">Autofill</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAutofill('hr@factoryflow.com', 'password')}
                    className="bg-slate-900/30 hover:bg-slate-900/80 p-2.5 rounded-xl border border-white/5 hover:border-blue-500/30 text-left transition-all group cursor-pointer"
                  >
                    <span className="block text-[10px] font-extrabold text-slate-300 group-hover:text-blue-400 transition-colors">HR Manager</span>
                    <span className="block text-[8px] text-slate-500 truncate mt-0.5">hr@factoryflow.com</span>
                    <span className="block text-[8px] text-blue-550/50 group-hover:text-cyan-400/80 font-mono mt-1 transition-colors">Autofill</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAutofill('john.doe@factoryflow.com', 'password')}
                    className="bg-slate-900/30 hover:bg-slate-900/80 p-2.5 rounded-xl border border-white/5 hover:border-blue-500/30 text-left transition-all group cursor-pointer"
                  >
                    <span className="block text-[10px] font-extrabold text-slate-300 group-hover:text-blue-400 transition-colors">Employee</span>
                    <span className="block text-[8px] text-slate-500 truncate mt-0.5">john.doe@factoryflow.com</span>
                    <span className="block text-[8px] text-blue-550/50 group-hover:text-cyan-400/80 font-mono mt-1 transition-colors">Autofill</span>
                  </button>
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
