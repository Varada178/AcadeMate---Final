

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { 
  LayoutDashboard, BookOpen, Calendar, GraduationCap, 
  Users, FileText, LogOut, Bell, Menu, X, ClipboardList,
  Clock, Activity, Moon, Sun, CheckSquare, FileBarChart,
  Settings, BarChart3, Briefcase, PieChart
} from 'lucide-react';
import { dataService } from '../services/apiService';
import { Notification } from '../types';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout, darkMode, toggleDarkMode } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  useEffect(() => {
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [darkMode]);

  useEffect(() => {
    if (user?.role === 'STUDENT') {
        dataService.getNotifications().then(setNotifications);
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  // Helper component for consistent sidebar links with Premium Pill Style
  const SidebarLink = ({ to, icon: Icon, label, exact = false }: { to: string, icon: any, label: string, exact?: boolean }) => {
    const isActive = to !== '#' && (exact ? location.pathname === to : location.pathname.startsWith(to) && (to !== '/student' && to !== '/teacher' && to !== '/admin' || location.pathname === to));
    
    return (
      <Link 
        to={to} 
        className={`
          group relative flex items-center gap-3 px-5 py-3 rounded-full transition-all duration-200 font-medium text-sm mx-3 my-1
          ${isActive 
            ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20 translate-x-1' 
            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200'
          }
        `}
        aria-current={isActive ? 'page' : undefined}
        data-placeholder={to === '#' ? 'true' : undefined}
      >
        <Icon size={20} className={`transition-colors duration-200 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'}`} />
        <span>{label}</span>
      </Link>
    );
  };

  const renderNavLinks = () => {
    if (!user) return null;

    // ADMIN Sidebar
    if (user.role === 'ADMIN') {
      return (
        <div className="space-y-2 mt-2" role="navigation" aria-label="Admin sidebar">
          <SidebarLink to="/admin" icon={LayoutDashboard} label="Dashboard" exact />
          <SidebarLink to="/admin/faculty" icon={Briefcase} label="Faculty Management" />
          <SidebarLink to="/admin/students" icon={Users} label="Student Management" />
          <SidebarLink to="/admin/analytics" icon={BarChart3} label="Analytics" />
          <SidebarLink to="/admin/reports" icon={FileText} label="System Reports" />
          
          <div className="my-3 mx-6 border-t border-slate-100 dark:border-slate-800" />
          
          <SidebarLink to="/admin/settings" icon={Settings} label="Settings" />
        </div>
      );
    }

    if (user.role === 'TEACHER') {
      return (
        <>
          <div className="px-6 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Academic</div>
          <SidebarLink to="/teacher" icon={LayoutDashboard} label="Dashboard" exact />
          <SidebarLink to="/teacher/students" icon={Users} label="Students" />
          <SidebarLink to="/teacher/attendance" icon={CheckSquare} label="Attendance" />
          <SidebarLink to="/teacher/marks" icon={ClipboardList} label="Marks Entry" />
          <SidebarLink to="/teacher/assignments" icon={FileText} label="Assignments" />
          
          <div className="px-6 mb-2 mt-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tools</div>
          <SidebarLink to="/teacher/exams" icon={Clock} label="Exams" />
          <SidebarLink to="/teacher/events" icon={Calendar} label="Events" />
          <SidebarLink to="/teacher/reports" icon={FileBarChart} label="Reports" />
          
          <div className="my-3 mx-6 border-t border-slate-100 dark:border-slate-800" />
          
          <SidebarLink to="/teacher/settings" icon={Settings} label="Settings" />
        </>
      );
    }

    if (user.role === 'STUDENT') {
      return (
        <>
          <div className="px-6 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Main</div>
          <SidebarLink to="/student" icon={LayoutDashboard} label="Dashboard" exact />
          <SidebarLink to="/student/profile" icon={GraduationCap} label="Student Info" />
          
          <div className="px-6 mb-2 mt-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Academics</div>
          <SidebarLink to="/student/assignments" icon={BookOpen} label="Assignments" />
          <SidebarLink to="/student/marks" icon={FileBarChart} label="Marks & Results" />
          <SidebarLink to="/student/attendance" icon={CheckSquare} label="Attendance" />
          <SidebarLink to="/student/exams" icon={Clock} label="Exams" />
          
          <div className="px-6 mb-2 mt-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Campus</div>
          <SidebarLink to="/student/events" icon={Activity} label="Events" />
        </>
      );
    }
  };

  return (
    <div className="h-screen w-full bg-slate-50 dark:bg-slate-950 flex text-slate-800 dark:text-slate-200 font-sans overflow-hidden transition-colors duration-200">
      
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-slate-900/20 z-40 lg:hidden backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside 
        className={`
            fixed lg:static inset-y-0 left-0 z-50 w-72 h-full flex-shrink-0 bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 transform transition-transform duration-300 ease-out shadow-xl lg:shadow-none flex flex-col
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            ${user?.role === 'ADMIN' ? 'border-l-4 border-l-amber-400' : ''}
        `}
        data-enhanced="true"
      >
        
        {/* Brand Logo */}
        <div className="h-16 flex-shrink-0 flex items-center justify-between px-6 border-b border-slate-100 dark:border-slate-900">
          <div className="flex items-center gap-3">
            <div className={`p-1.5 rounded-lg shadow-md ${user?.role === 'ADMIN' ? 'bg-slate-800 shadow-slate-800/30' : 'bg-blue-600 shadow-blue-600/30'} text-white`}>
                {user?.role === 'ADMIN' ? <Settings size={20} /> : <GraduationCap size={20} />}
            </div>
            <span className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 tracking-tight">AcadeMate</span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400 hover:text-slate-600">
            <X size={24} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto py-6 space-y-6 custom-scrollbar">
          
          {/* Profile Card */}
          <div className="px-4">
            <div className="bg-slate-50 dark:bg-slate-900 rounded-xl p-3 border border-slate-100 dark:border-slate-800 flex items-center gap-3">
                <img 
                    src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.firstName}+${user?.lastName}&background=${user?.role === 'ADMIN' ? '1e293b' : '3b82f6'}&color=fff&size=128`} 
                    alt="Profile" 
                    className="w-10 h-10 rounded-full border border-white dark:border-slate-700 shadow-sm object-cover"
                />
                <div className="overflow-hidden">
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">
                        {user?.firstName} {user?.lastName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate capitalize">
                        {user?.role.toLowerCase()}
                    </p>
                </div>
            </div>
          </div>
          
          {/* Divider below profile for Admins */}
          {user?.role === 'ADMIN' && <div className="border-t border-slate-100 dark:border-slate-800 mx-6 -my-2" />}

          {/* Navigation */}
          <nav className="space-y-0.5">
            {renderNavLinks()}
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="p-4 flex-shrink-0 border-t border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-950">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-6 py-3 text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-all group font-bold text-sm"
          >
            <LogOut size={20} className="group-hover:scale-105 transition-transform" /> 
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full min-w-0 overflow-hidden relative">
        
        {/* College Header Bar */}
        <div className="bg-slate-900 text-white text-center py-2 px-4 text-[10px] md:text-xs font-bold tracking-widest uppercase z-20 flex-shrink-0">
             BLDEA's V.P. Dr. P.G. Halakatti College of Engineering & Technology, Vijayapura
        </div>

        <header className="h-16 flex-shrink-0 bg-white dark:bg-slate-950 flex items-center justify-between px-4 lg:px-8 border-b border-slate-200 dark:border-slate-800 z-10">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
            <Menu size={24} />
          </button>

          {/* Breadcrumb / Title Placeholder */}
          <div className="hidden md:block">
             <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 tracking-tight">
                {user?.role === 'STUDENT' ? 'Student Portal' : user?.role === 'TEACHER' ? 'Faculty Portal' : 'Admin Console'}
             </h2>
          </div>

          <div className="flex items-center gap-3 ml-auto">
             <button onClick={toggleDarkMode} className="p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors focus:outline-none">
                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
             </button>

             <div className="relative">
                <button 
                    onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                    className="relative p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors focus:outline-none"
                >
                    <Bell size={20} />
                    {unreadCount > 0 && (
                        <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white dark:ring-slate-950 animate-pulse"></span>
                    )}
                </button>

                {showNotifDropdown && (
                    <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-900">
                            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">Notifications</h3>
                            {unreadCount > 0 && <span className="bg-blue-100 text-blue-700 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wide">{unreadCount} New</span>}
                        </div>
                        <div className="max-h-80 overflow-y-auto">
                            {notifications.length === 0 ? (
                                <div className="p-8 text-center text-slate-500 text-sm flex flex-col items-center">
                                    <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-full mb-3">
                                        <Bell size={20} className="text-slate-400" />
                                    </div>
                                    No new notifications
                                </div>
                            ) : (
                                notifications.slice(0, 5).map(n => (
                                    <div key={n.id} className={`p-4 border-b border-slate-50 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors ${!n.read ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}>
                                        <div className="flex gap-3">
                                            <div className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${n.type === 'DANGER' ? 'bg-red-500' : 'bg-blue-500'}`} />
                                            <div>
                                                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{n.title}</p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{n.message}</p>
                                                <p className="text-[10px] text-slate-400 mt-1.5 font-medium">{n.date}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                        <div className="p-3 text-center border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                            <Link to="/student/notifications" onClick={() => setShowNotifDropdown(false)} className="text-xs text-blue-600 hover:text-blue-700 font-bold uppercase tracking-wide hover:underline">View All Activity</Link>
                        </div>
                    </div>
                )}
             </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 lg:p-8 scroll-smooth bg-slate-50 dark:bg-slate-950">
          <div className="max-w-7xl mx-auto animate-in fade-in duration-500 h-full">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};
