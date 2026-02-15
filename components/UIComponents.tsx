
import React from 'react';
import { X } from 'lucide-react';

// Clean white card with soft shadow, removed heavy borders for a cleaner look
export const Card: React.FC<{ children: React.ReactNode; className?: string; title?: string; action?: React.ReactNode; gradientHeader?: boolean }> = ({ children, className = '', title, action, gradientHeader = false }) => (
  <div className={`bg-white dark:bg-slate-900 rounded-2xl shadow-[0_2px_10px_-2px_rgba(0,0,0,0.04)] dark:shadow-none border border-slate-200 dark:border-slate-800 overflow-hidden transition-all hover:shadow-md duration-300 ${className}`}>
    {title && (
        <div className={`px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center ${gradientHeader ? 'bg-slate-50 dark:bg-slate-900' : ''}`}>
            <h3 className="font-bold text-slate-800 dark:text-slate-100 tracking-tight">{title}</h3>
            {action && <div>{action}</div>}
        </div>
    )}
    <div className="p-6">{children}</div>
  </div>
);

export const StatsCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; color?: string }> = ({ title, value, icon, color }) => {
  // Simplified gradient logic for Stats Icons to be cleaner
  const getGradient = (colorClass?: string) => {
    if (!colorClass) return 'bg-blue-600';
    if (colorClass.includes('blue')) return 'bg-blue-600';
    if (colorClass.includes('purple')) return 'bg-purple-600';
    if (colorClass.includes('emerald')) return 'bg-emerald-600';
    if (colorClass.includes('green')) return 'bg-emerald-600';
    if (colorClass.includes('orange')) return 'bg-orange-600';
    if (colorClass.includes('red')) return 'bg-red-600';
    return 'bg-slate-700';
  };

  const bgClass = getGradient(color);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] border border-slate-200 dark:border-slate-800 flex items-center gap-5 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 group">
      <div className={`p-4 rounded-xl ${bgClass} text-white shadow-md shadow-blue-900/5 group-hover:scale-110 transition-transform duration-300`}>
        {React.cloneElement(icon as React.ReactElement<any>, { size: 24, className: 'text-white' })}
      </div>
      <div>
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-0.5">{title}</p>
        <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{value}</h3>
      </div>
    </div>
  );
};

// Updated Buttons to be solid, clean colors
export const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'ghost' }> = ({ 
  children, variant = 'primary', className = '', ...props 
}) => {
  const baseClass = "px-4 py-2.5 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 justify-center text-sm active:scale-95 duration-200 focus:ring-4 focus:ring-blue-500/20 outline-none";
  
  const variants = {
    // Solid Blue Primary
    primary: "bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/20 border border-transparent",
    // Clean White Secondary
    secondary: "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-sm",
    danger: "bg-red-50 text-red-700 hover:bg-red-100 border border-red-100",
    outline: "border-2 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-500 hover:text-blue-600 bg-transparent",
    ghost: "text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-800"
  };
  
  return (
    <button className={`${baseClass} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};

// Updated Badges to pastel backgrounds with strong text for readability
export const Badge: React.FC<{ children: React.ReactNode; color?: 'green' | 'blue' | 'yellow' | 'red' | 'slate' | 'purple' }> = ({ children, color = 'slate' }) => {
  const colors = {
    green: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800',
    blue: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800',
    yellow: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800',
    red: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800',
    slate: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
    purple: 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/30 dark:text-purple-400 dark:border-purple-800',
  };
  return <span className={`px-2.5 py-1 rounded-md text-xs font-bold border ${colors[color]}`}>{children}</span>;
};

export const ProgressBar: React.FC<{ value: number; max?: number; color?: string; height?: string }> = ({ value, max = 100, color, height = 'h-2.5' }) => {
    const percentage = Math.min(100, Math.max(0, (value / max) * 100));
    
    let bgClass = 'bg-blue-600';
    if (color?.includes('red')) bgClass = 'bg-red-600';
    else if (color?.includes('emerald') || color?.includes('green')) bgClass = 'bg-emerald-500';
    else if (color?.includes('purple')) bgClass = 'bg-purple-500';
    else if (color?.includes('orange')) bgClass = 'bg-orange-500';

    return (
        <div className={`w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden ${height}`}>
            <div 
                className={`h-full ${bgClass} transition-all duration-700 ease-out relative`} 
                style={{ width: `${percentage}%` }}
            >
            </div>
        </div>
    );
};

export const Modal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }> = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-900">
                    <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">{title}</h3>
                    <button onClick={onClose} className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"><X size={20} /></button>
                </div>
                <div className="p-6">
                    {children}
                </div>
            </div>
        </div>
    );
}
