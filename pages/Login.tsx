

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuthStore } from '../store/authStore';
import { authService } from '../services/apiService';
import { Role } from '../types';
import { BookOpen, UserCheck, Shield, Lock, User, ArrowLeft, GraduationCap, Loader2 } from 'lucide-react';
import { PortalCard, LoginInput, DemoChips } from '../components/LoginComponents';

// --- Schemas ---
const studentSchema = z.object({
  username: z.string().min(3, 'ID must be at least 3 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const teacherSchema = z.object({
  username: z.string().min(2, 'Teacher ID must be valid'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const adminSchema = z.object({
  username: z.string().min(2, 'Please enter a valid ID or Email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormInputs = z.infer<typeof studentSchema>;

export const Login = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated, user } = useAuthStore((state) => state);
  
  // UI State
  const [view, setView] = useState<'LANDING' | 'FORM'>('LANDING');
  const [selectedRole, setSelectedRole] = useState<Role>('STUDENT');
  const [isLoading, setIsLoading] = useState(false);
  const [globalError, setGlobalError] = useState('');

  // Redirect if already logged in
  useEffect(() => {
      if (isAuthenticated && user) {
          if (user.role === 'ADMIN') navigate('/admin');
          else if (user.role === 'TEACHER') navigate('/teacher');
          else navigate('/student');
      }
  }, [isAuthenticated, user, navigate]);

  // Form Setup
  const currentSchema = selectedRole === 'STUDENT' ? studentSchema : selectedRole === 'TEACHER' ? teacherSchema : adminSchema;
  
  const { register, handleSubmit, formState: { errors }, reset, setValue, setFocus } = useForm<LoginFormInputs>({
    resolver: zodResolver(currentSchema),
    mode: 'onChange'
  });

  // Reset form when role changes
  useEffect(() => {
    reset();
    setGlobalError('');
    if (view === 'FORM') {
        setTimeout(() => setFocus('username'), 100);
    }
  }, [selectedRole, view, reset, setFocus]);

  const handleRoleSelect = (role: Role) => {
    setSelectedRole(role);
    setView('FORM');
  };

  const onSubmit = async (data: LoginFormInputs) => {
    setIsLoading(true);
    setGlobalError('');
    try {
      const user = await authService.login(data.username, data.password, selectedRole);
      login(user);
      // Redirect handled by useEffect
    } catch (err: any) {
      setGlobalError(err.message || 'Login failed');
      setIsLoading(false);
    }
  };

  const fillCredentials = (u: string, p: string) => {
      setValue('username', u);
      setValue('password', p);
      setFocus('password'); 
  };

  // Prevent flash of content if authenticated
  if (isAuthenticated && user) {
      return (
          <div className="min-h-screen flex items-center justify-center bg-slate-50">
              <Loader2 className="animate-spin text-blue-600" size={40} />
          </div>
      );
  }

  return (
    <div className="min-h-screen font-sans text-slate-800 flex flex-col relative overflow-hidden selection:bg-blue-100 selection:text-blue-900">
      
      {/* --- Soft Modern Dynamic Background (Light Blue & Cream) --- */}
      <div className="absolute inset-0 bg-[#F8FAFC] z-0">
          {/* Soft Cream/Orange Orb */}
          <div className="absolute top-[-20%] right-[-10%] w-[60vw] h-[60vw] bg-orange-100/40 rounded-full blur-[100px] animate-pulse duration-[8000ms]"></div>
          {/* Soft Light Blue Orb */}
          <div className="absolute bottom-[-20%] left-[-10%] w-[60vw] h-[60vw] bg-blue-100/50 rounded-full blur-[120px] animate-pulse duration-[10000ms]"></div>
          {/* Subtle Cyan Center */}
          <div className="absolute top-[40%] left-[30%] w-[40vw] h-[40vw] bg-cyan-50/60 rounded-full blur-[90px]"></div>
          
          {/* Grain Texture for aesthetic finish */}
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-multiply"></div>
      </div>

      {/* --- Prominent Top Header --- */}
      <header className="relative z-20 w-full py-8 px-4 text-center">
          <h1 className="text-xl md:text-3xl font-extrabold text-slate-900 uppercase tracking-widest leading-tight drop-shadow-sm">
              BLDEA's V.P. Dr. P.G. Halakatti College of Engineering & Technology
          </h1>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-4 flex flex-col justify-center relative z-10">
        
        {view === 'LANDING' && (
            <div className="w-full animate-in fade-in zoom-in-95 duration-500 delay-150">
                
                {/* Welcome Section */}
                <div className="text-center mb-12 md:mb-16">
                    <h2 className="text-5xl md:text-7xl font-black tracking-tight mb-4">
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-blue-800 to-slate-700 drop-shadow-sm">
                            Welcome to AcadeMate
                        </span>
                    </h2>
                    
                    <div className="flex items-center justify-center gap-3 opacity-90">
                        <div className="h-px w-12 bg-gradient-to-r from-transparent to-slate-400"></div>
                        <p className="text-slate-600 text-lg md:text-xl font-medium tracking-wide">
                            Your Gateway to Academic Excellence
                        </p>
                        <div className="h-px w-12 bg-gradient-to-l from-transparent to-slate-400"></div>
                    </div>
                </div>

                {/* Login Options */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto">
                    <PortalCard 
                        icon={<BookOpen size={32} />}
                        title="Student Portal"
                        description="Access your attendance, results, and learning resources."
                        onClick={() => handleRoleSelect('STUDENT')}
                        colorTheme="blue"
                    />
                    <PortalCard 
                        icon={<UserCheck size={32} />}
                        title="Faculty Portal"
                        description="Manage classes, attendance, and student performance."
                        onClick={() => handleRoleSelect('TEACHER')}
                        colorTheme="purple"
                    />
                    <PortalCard 
                        icon={<Shield size={32} />}
                        title="Admin Portal"
                        description="System configuration, user management, and analytics."
                        onClick={() => handleRoleSelect('ADMIN')}
                        colorTheme="dark"
                    />
                </div>
            </div>
        )}

        {view === 'FORM' && (
            <div className="w-full max-w-md mx-auto animate-in fade-in slide-in-from-bottom-8 duration-300">
                <button 
                    onClick={() => setView('LANDING')}
                    className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-800 mb-6 transition-colors group"
                >
                    <div className="p-1 bg-white rounded-full group-hover:bg-slate-200 transition-colors shadow-sm border border-slate-200">
                        <ArrowLeft size={16} /> 
                    </div>
                    Back to Selection
                </button>

                <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] border border-white p-8 md:p-10 relative overflow-hidden">
                    {/* Top Accent Bar */}
                    <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${
                        selectedRole === 'TEACHER' ? 'from-purple-500 to-pink-500' : 
                        selectedRole === 'ADMIN' ? 'from-slate-700 to-slate-900' : 
                        'from-blue-500 to-cyan-500'
                    }`}></div>

                    <div className="text-center mb-8">
                        <div className={`w-20 h-20 mx-auto rounded-2xl flex items-center justify-center mb-4 shadow-lg transform rotate-3 transition-transform hover:rotate-0 ${
                            selectedRole === 'TEACHER' ? 'bg-purple-50 text-purple-600' : 
                            selectedRole === 'ADMIN' ? 'bg-slate-100 text-slate-800' : 
                            'bg-blue-50 text-blue-600'
                        }`}>
                            {selectedRole === 'STUDENT' && <GraduationCap size={40} />}
                            {selectedRole === 'TEACHER' && <UserCheck size={40} />}
                            {selectedRole === 'ADMIN' && <Shield size={40} />}
                        </div>
                        <h2 className="text-2xl font-black text-slate-800 tracking-tight">
                            {selectedRole === 'STUDENT' ? 'Student Login' : selectedRole === 'TEACHER' ? 'Faculty Login' : 'Admin Login'}
                        </h2>
                        <p className="text-slate-500 text-sm mt-2 font-medium">Sign in to your dashboard</p>
                    </div>

                    {globalError && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm font-bold text-center animate-shake">
                            {globalError}
                        </div>
                    )}

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        <LoginInput 
                            label={selectedRole === 'STUDENT' ? 'Student ID / USN' : selectedRole === 'TEACHER' ? 'Teacher ID' : 'HOD ID / Email'} 
                            placeholder={selectedRole === 'STUDENT' ? '73229' : selectedRole === 'TEACHER' ? '101' : '1010'}
                            {...register('username')}
                            error={errors.username?.message}
                            icon={<User size={20} />}
                            autoFocus
                        />
                        
                        <div className="space-y-1">
                            <LoginInput 
                                label="Password" 
                                type="password" 
                                placeholder="••••••••" 
                                {...register('password')}
                                error={errors.password?.message}
                                icon={<Lock size={20} />}
                            />
                            <div className="flex justify-end">
                                <button type="button" className="text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline mt-1">
                                    Forgot Password?
                                </button>
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            disabled={isLoading}
                            className={`
                                w-full py-3.5 rounded-xl font-bold text-white shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-2 mt-4
                                ${selectedRole === 'TEACHER' 
                                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-purple-500/30' 
                                    : selectedRole === 'ADMIN'
                                    ? 'bg-gradient-to-r from-slate-700 to-slate-900 hover:from-slate-800 hover:to-black shadow-slate-500/30'
                                    : 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 shadow-blue-500/30'
                                }
                            `}
                        >
                            {isLoading ? <Loader2 className="animate-spin" /> : 'Sign In to Portal'}
                        </button>
                    </form>

                    <div className="mt-8 pt-6 border-t border-slate-100 text-center">
                         <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-4">Demo Credentials</p>
                         <DemoChips role={selectedRole} onFill={fillCredentials} />
                    </div>
                </div>
            </div>
        )}

      </main>
    </div>
  );
};
