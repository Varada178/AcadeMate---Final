


import React from 'react';
import { AlertCircle, ArrowRight } from 'lucide-react';

// --- Types ---
interface PortalCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
  colorTheme: 'blue' | 'purple' | 'dark'; // Themes for gradient look
}

interface LoginInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  icon?: React.ReactNode;
}

// --- Components ---

export const PortalCard: React.FC<PortalCardProps> = ({ icon, title, description, onClick, colorTheme }) => {
  
  const getThemeStyles = () => {
      switch(colorTheme) {
          case 'purple': 
            return {
                iconBg: 'bg-purple-100 text-purple-700 group-hover:bg-purple-600 group-hover:text-white',
                hoverBorder: 'hover:border-purple-200',
                hoverShadow: 'hover:shadow-[0_8px_30px_rgb(168,85,247,0.15)]', // Soft Purple
                btnText: 'group-hover:text-purple-700'
            };
          case 'dark':
            return {
                iconBg: 'bg-slate-100 text-slate-700 group-hover:bg-slate-800 group-hover:text-white',
                hoverBorder: 'hover:border-slate-300',
                hoverShadow: 'hover:shadow-[0_8px_30px_rgb(30,41,59,0.15)]', // Soft Slate
                btnText: 'group-hover:text-slate-800'
            };
          default: // Blue
            return {
                iconBg: 'bg-blue-100 text-blue-700 group-hover:bg-blue-600 group-hover:text-white',
                hoverBorder: 'hover:border-blue-200',
                hoverShadow: 'hover:shadow-[0_8px_30px_rgb(37,99,235,0.15)]', // Soft Blue
                btnText: 'group-hover:text-blue-700'
            };
      }
  };

  const styles = getThemeStyles();

  return (
    <button 
      onClick={onClick}
      className={`
        flex flex-col items-start text-left w-full h-full p-8
        bg-white/80 backdrop-blur-md rounded-3xl border border-white/60
        shadow-xl shadow-blue-900/5
        transition-all duration-500 ease-out
        group hover:-translate-y-2 ${styles.hoverShadow} ${styles.hoverBorder}
        focus:outline-none focus:ring-4 focus:ring-blue-500/20 relative overflow-hidden
      `}
      aria-label={`Login to ${title}`}
    >
      {/* Card content */}
      <div className={`
        w-16 h-16 rounded-2xl flex items-center justify-center mb-6 transition-all duration-500 shadow-sm
        ${styles.iconBg}
      `}>
        {React.cloneElement(icon as React.ReactElement<any>, { size: 32 })}
      </div>
      
      <h3 className="text-2xl font-bold text-slate-800 mb-3 tracking-tight">{title}</h3>
      <p className="text-slate-600 text-sm leading-relaxed mb-8 font-medium">
        {description}
      </p>

      <div className={`
        mt-auto flex items-center gap-2 font-bold text-sm text-slate-400 transition-colors duration-300
        ${styles.btnText}
      `}>
        <span>Login to Portal</span> 
        <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
      </div>
    </button>
  );
};

export const LoginInput = React.forwardRef<HTMLInputElement, LoginInputProps>(
  ({ label, error, icon, className = '', ...props }, ref) => (
    <div className="space-y-2 w-full text-left">
      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
        {label}
      </label>
      <div className="relative group">
        {icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors pointer-events-none">
            {icon}
          </div>
        )}
        <input
          ref={ref}
          className={`
            w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 outline-none transition-all font-medium
            placeholder:text-slate-400
            ${icon ? 'pl-12' : ''}
            ${error 
              ? 'border-red-200 bg-red-50/50 focus:border-red-500 focus:ring-4 focus:ring-red-500/10' 
              : 'focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 hover:border-slate-300'
            }
            ${className}
          `}
          {...props}
        />
      </div>
      {error && (
        <p className="text-xs font-bold text-red-500 flex items-center gap-1.5 ml-1 animate-in slide-in-from-top-1 fade-in">
          <AlertCircle size={14} /> {error}
        </p>
      )}
    </div>
  )
);
LoginInput.displayName = 'LoginInput';

export const DemoChips = ({ role, onFill }: { role: string, onFill: (u: string, p: string) => void }) => {
    const creds = role === 'STUDENT' ? { u: '73229', p: 'CSE@BLDEACET', label: 'Student (Prabhanjan)' } 
                : role === 'TEACHER' ? { u: '101', p: 'CSE@BLDEACET', label: 'Faculty (Dr. Leena)' }
                : { u: '1010', p: 'CSE@BLDEACET', label: 'Admin (HOD)' };
    
    return (
        <button 
            onClick={() => onFill(creds.u, creds.p)}
            type="button"
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 rounded-full text-xs font-bold text-slate-500 hover:text-blue-600 cursor-pointer transition-all shadow-sm hover:shadow-md"
        >
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-lg shadow-green-500/50"></span>
            Auto-fill {creds.label}
        </button>
    );
};
