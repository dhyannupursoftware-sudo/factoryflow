import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Mail, Lock, User, UserPlus, ArrowLeft, ArrowRight, Building2, Briefcase, Users, CheckCircle2, DollarSign, Sparkles, TrendingUp } from 'lucide-react';
import Logo from '../components/ui/Logo';

const registerSchema = z.object({
  name: z.string().min(1, 'Full name is required'),
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
  companyName: z.string().min(1, 'Company name is required'),
  industry: z.string().optional(),
  workforceSize: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type RegisterSchemaType = z.infer<typeof registerSchema>;

export const Register: React.FC = () => {
  const { register: registerUser } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [step, setStep] = React.useState(1);

  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<RegisterSchemaType>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      industry: 'automotive',
      workforceSize: '50-200',
    }
  });

  const onSubmit = async (data: RegisterSchemaType) => {
    try {
      await registerUser(data.name, data.email, data.password, data.confirmPassword);
      toast.success('Company account registered successfully!');
      navigate('/');
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(errMsg);
    }
  };

  const handleNextStep = async () => {
    if (step === 1) {
      const isValid = await trigger(['name', 'email']);
      if (isValid) setStep(2);
    } else if (step === 2) {
      const isValid = await trigger(['password', 'confirmPassword']);
      if (isValid) setStep(3);
    }
  };

  return (
    <div 
      className="min-h-screen text-white flex relative overflow-hidden font-sans"
      style={{ background: 'linear-gradient(135deg, #020617 0%, #0B1120 50%, #111827 100%)' }}
    >
      {/* Background animated grids & fog overlays */}
      <div className="absolute inset-0 futuristic-grid opacity-20 pointer-events-none z-0" />
      <div className="absolute inset-0 fog-layer-1 pointer-events-none z-0" />
      <div className="absolute inset-0 fog-layer-2 pointer-events-none z-0" />
      <div className="absolute top-[-15%] left-[-15%] w-[60%] h-[60%] rounded-full bg-blue-600/10 blur-[160px] pointer-events-none" />
      <div className="absolute bottom-[-15%] right-[-15%] w-[60%] h-[60%] rounded-full bg-cyan-500/10 blur-[160px] pointer-events-none" />

      {/* Main Container */}
      <div className="w-full flex z-10 flex-col lg:flex-row">
        
        {/* Left Side: Slogans, badges, and dashboard widgets */}
        <div className="w-full lg:w-[55%] p-8 sm:p-12 xl:p-16 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/5 relative">
          {/* Header logo area */}
          <div className="flex items-center gap-3 mb-10">
            <Logo size={36} className="filter drop-shadow-[0_0_10px_rgba(6,182,212,0.3)]" />
            <span className="font-display font-bold text-2xl tracking-wider bg-gradient-to-r from-white to-slate-355 bg-clip-text text-transparent">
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
              <svg className="w-full h-10 overflow-visible mt-2" viewBox="0 0 300 40">
                <defs>
                  <linearGradient id="widget-grad-reg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M0 35 Q30 15 60 25 T120 10 T180 30 T240 15 T300 10 L300 40 L0 40 Z" fill="url(#widget-grad-reg)" />
                <path d="M0 35 Q30 15 60 25 T120 10 T180 30 T240 15 T300 10" fill="none" stroke="#06b6d4" strokeWidth="2" strokeLinecap="round" />
                <circle cx="300" cy="10" r="3" fill="#06b6d4" />
                <circle cx="300" cy="10" r="6" fill="none" stroke="#06b6d4" strokeWidth="1.5" className="animate-ping" />
              </svg>
            </div>
          </div>

          {/* Footer */}
          <div className="text-xs text-slate-500 mt-12 flex justify-between border-t border-white/5 pt-6">
            <span>© 2026 FactoryFlow. All rights reserved.</span>
            <div className="flex gap-4">
              <a href="#" className="hover:text-slate-350 transition-colors">Security</a>
              <a href="#" className="hover:text-slate-350 transition-colors">Privacy</a>
            </div>
          </div>
        </div>

        {/* Right Side: Multi-Step Wizard Card */}
        <div className="w-full lg:w-[45%] p-6 sm:p-12 xl:p-16 flex flex-col justify-center bg-slate-950/20 backdrop-blur-md relative">
          
          <div className="max-w-md w-full mx-auto">
            {/* Transparent glowing glass card */}
            <div className="glass-panel glowing-glow-border p-8 md:p-10 rounded-3xl border border-white/5 shadow-2xl relative">
              
              {/* Wizard Steps indicator bar */}
              <div className="w-full bg-slate-900 border border-white/5 h-1 rounded-full overflow-hidden mb-6">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-cyan-400 h-full rounded-full transition-all duration-300"
                  style={{ width: `${(step / 3) * 100}%` }}
                />
              </div>

              <div className="mb-6">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Step {step} of 3</span>
                  <span className="text-[9px] font-bold text-blue-400">
                    {step === 1 && "Account Information"}
                    {step === 2 && "Security Setup"}
                    {step === 3 && "Company Profile"}
                  </span>
                </div>
                <h2 className="text-2xl font-extrabold font-display text-white mb-2 tracking-tight">
                  {step === 1 && "Admin Registration"}
                  {step === 2 && "Create Credentials"}
                  {step === 3 && "Establish Factory Portal"}
                </h2>
                <p className="text-slate-400 text-xs">
                  Already have a management account?{' '}
                  <Link to="/login" className="text-blue-400 hover:text-blue-300 font-bold underline transition-colors">
                    Sign In here.
                  </Link>
                </p>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* STEP 1: Account setup */}
                {step === 1 && (
                  <div className="space-y-4 animate-fade-in-up">
                    <Input
                      label="Full Name"
                      type="text"
                      placeholder="e.g. Dhyan Patel"
                      icon={<User className="w-4 h-4 text-slate-450" />}
                      error={errors.name?.message}
                      className="bg-slate-950/50 border-white/5 focus:border-blue-500 focus:ring-blue-500/20 text-slate-200"
                      {...register('name')}
                    />

                    <Input
                      label="Email Address"
                      type="email"
                      placeholder="name@company.com"
                      icon={<Mail className="w-4 h-4 text-slate-450" />}
                      error={errors.email?.message}
                      className="bg-slate-950/50 border-white/5 focus:border-blue-500 focus:ring-blue-500/20 text-slate-200"
                      {...register('email')}
                    />
                  </div>
                )}

                {/* STEP 2: Password setup */}
                {step === 2 && (
                  <div className="space-y-4 animate-fade-in-up">
                    <Input
                      label="Password"
                      type="password"
                      placeholder="••••••••"
                      icon={<Lock className="w-4 h-4 text-slate-455" />}
                      error={errors.password?.message}
                      className="bg-slate-950/50 border-white/5 focus:border-blue-500 focus:ring-blue-500/20 text-slate-200"
                      {...register('password')}
                    />

                    <Input
                      label="Confirm Password"
                      type="password"
                      placeholder="••••••••"
                      icon={<Lock className="w-4 h-4 text-slate-455" />}
                      error={errors.confirmPassword?.message}
                      className="bg-slate-950/50 border-white/5 focus:border-blue-500 focus:ring-blue-500/20 text-slate-200"
                      {...register('confirmPassword')}
                    />
                  </div>
                )}

                {/* STEP 3: Company Setup */}
                {step === 3 && (
                  <div className="space-y-4 animate-fade-in-up">
                    <Input
                      label="Company Name"
                      type="text"
                      placeholder="e.g. Patel Industries"
                      icon={<Building2 className="w-4 h-4 text-slate-455" />}
                      error={errors.companyName?.message}
                      className="bg-slate-950/50 border-white/5 focus:border-blue-500 focus:ring-blue-500/20 text-slate-200"
                      {...register('companyName')}
                    />

                    <div className="w-full text-left mb-4">
                      <label className="block text-slate-350 text-xs font-semibold uppercase tracking-wider mb-2 font-display">
                        Factory Industry / Sector
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                          <Briefcase className="w-4 h-4 text-slate-450" />
                        </div>
                        <select 
                          {...register('industry')}
                          className="w-full glass-input rounded-xl text-sm py-2.5 pl-11 pr-4 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition duration-200 appearance-none bg-slate-950/50 border-white/5 text-slate-200 cursor-pointer"
                        >
                          <option value="automotive">Automotive & Metal Fabricating</option>
                          <option value="electronics">Electronics & Semiconductors</option>
                          <option value="textiles">Textiles & Garment Manufacturing</option>
                          <option value="food">Food & Beverage Processing</option>
                          <option value="pharmaceutical">Chemicals & Pharmaceuticals</option>
                          <option value="other">General Assembly & Warehousing</option>
                        </select>
                      </div>
                    </div>

                    <div className="w-full text-left mb-4">
                      <label className="block text-slate-350 text-xs font-semibold uppercase tracking-wider mb-2 font-display">
                        Workforce Size Range
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-550">
                          <Users className="w-4 h-4 text-slate-450" />
                        </div>
                        <select 
                          {...register('workforceSize')}
                          className="w-full glass-input rounded-xl text-sm py-2.5 pl-11 pr-4 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition duration-200 appearance-none bg-slate-955/50 border-white/5 text-slate-200 cursor-pointer"
                        >
                          <option value="under-50">Under 50 active workers</option>
                          <option value="50-200">50 - 200 active workers</option>
                          <option value="200-500">200 - 500 active workers</option>
                          <option value="above-500">500+ active workers</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* Navigation Button Controls */}
                <div className="flex gap-3 pt-4">
                  {step > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setStep(step - 1)}
                      className="flex-1 py-3 text-xs font-bold rounded-xl border border-white/5 text-slate-300 hover:text-white transition-all cursor-pointer bg-slate-950/20"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 mr-1" />
                      Back
                    </Button>
                  )}
                  
                  {step < 3 ? (
                    <Button
                      type="button"
                      variant="primary"
                      onClick={handleNextStep}
                      className="flex-1 py-3.5 text-xs font-bold bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 border-0 rounded-xl transition-all shadow-lg cursor-pointer hover:scale-[1.01]"
                    >
                      Next Step
                      <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      variant="primary"
                      loading={isSubmitting}
                      className="flex-1 py-3.5 text-xs font-bold bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 border-0 rounded-xl transition-all shadow-lg cursor-pointer hover:scale-[1.01]"
                    >
                      <UserPlus className="w-3.5 h-3.5 mr-1" />
                      Submit & Launch
                    </Button>
                  )}
                </div>
              </form>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
