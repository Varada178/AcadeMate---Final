
import React, { useEffect, useState } from 'react';
import { Layout } from '../../components/Layout';
import { StatsCard, Button, Badge, Card } from '../../components/UIComponents';
import { useAuthStore } from '../../store/authStore';
import { Teacher, TeacherStats, ClassSession, Activity } from '../../types';
import { dataService } from '../../services/apiService';
import { Users, CheckCircle, AlertTriangle, FileText, Calendar, Clock, ArrowRight, CheckSquare, Activity as ActivityIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export const TeacherOverview = () => {
  const { user } = useAuthStore();
  const teacher = user as Teacher;
  const navigate = useNavigate();
  
  const [stats, setStats] = useState<TeacherStats | null>(null);
  const [classes, setClasses] = useState<ClassSession[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);

  useEffect(() => {
    dataService.getTeacherStats().then(setStats);
    dataService.getUpcomingClasses().then(setClasses);
    dataService.getRecentActivity().then(setActivity);
  }, []);

  return (
    <Layout>
       <div className="space-y-8">
          {/* Welcome Header */}
          <div className="flex flex-col gap-1 animate-in slide-in-from-top-4 duration-500">
              <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">Welcome back, <span className="text-blue-600">{teacher.firstName} {teacher.lastName}</span></h1>
              <p className="text-slate-500 dark:text-slate-400 font-medium">{teacher.department || 'Computer Science Department'}</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in duration-700">
             <StatsCard 
                title="Total Students" 
                value={stats?.totalStudents || 0} 
                icon={<Users />} 
                color="text-blue-600"
             />
             <StatsCard 
                title="Avg Attendance" 
                value={`${stats?.averageAttendance || 0}%`} 
                icon={<CheckCircle />} 
                color="text-emerald-600"
             />
             <StatsCard 
                title="Low Attendance" 
                value="8 Students" 
                icon={<AlertTriangle />} 
                color="text-red-500"
             />
             <StatsCard 
                title="Pending Marks" 
                value="2 Subjects" 
                icon={<FileText />} 
                color="text-orange-500"
             />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Col: Upcoming Classes */}
              <div className="lg:col-span-2 space-y-6">
                  <div className="flex justify-between items-center">
                      <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">Upcoming Classes</h2>
                      <Link to="/teacher/attendance" className="text-sm font-bold text-blue-600 hover:underline">View Schedule</Link>
                  </div>

                  <div className="space-y-4">
                      {classes.map((cls) => (
                          <div key={cls.id} className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:shadow-md hover:border-blue-200 dark:hover:border-blue-800 transition-all duration-300 group">
                              <div className="flex gap-5 items-center">
                                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-4 rounded-xl text-blue-600 dark:text-blue-400 flex flex-col items-center justify-center min-w-[70px] border border-blue-100 dark:border-blue-800/50 shadow-sm">
                                      <span className="text-xs font-black uppercase tracking-wider">{cls.time.split(' ')[0]}</span>
                                      <span className="text-xs font-medium opacity-70">{cls.time.split(' ')[1]}</span>
                                  </div>
                                  <div>
                                      <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 transition-colors">{cls.subject}</h3>
                                      <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400 mt-1.5">
                                          <span className="flex items-center gap-1.5 font-medium"><Users size={16} /> Sec {cls.section}</span>
                                          <span className="flex items-center gap-1.5 font-medium"><Clock size={16} /> {cls.room}</span>
                                      </div>
                                  </div>
                              </div>
                              
                              <div className="flex items-center gap-3 w-full md:w-auto">
                                  {cls.isToday && cls.status === 'UPCOMING' ? (
                                      <Button 
                                        onClick={() => navigate('/teacher/attendance')}
                                        className="w-full md:w-auto shadow-lg"
                                      >
                                          <CheckSquare size={18} /> Record Attendance
                                      </Button>
                                  ) : (
                                      <Badge color="slate">Completed</Badge>
                                  )}
                              </div>
                          </div>
                      ))}
                      {classes.length === 0 && (
                          <div className="text-center p-12 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-500">
                             <Calendar size={40} className="mx-auto mb-3 opacity-20" />
                             No classes scheduled for today.
                          </div>
                      )}
                  </div>
              </div>

              {/* Right Col: Recent Activity */}
              <div className="space-y-6">
                  <div className="flex justify-between items-center">
                      <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">Recent Activity</h2>
                  </div>

                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-2 shadow-sm">
                      {activity.map((act) => (
                          <div key={act.id} className="flex gap-4 p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl transition-colors border-b border-slate-100 dark:border-slate-800 last:border-0 last:border-b-0">
                              <div className={`mt-1 p-2.5 rounded-full h-fit shrink-0 shadow-sm ${
                                  act.type === 'SUBMISSION' ? 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400' :
                                  act.type === 'ALERT' ? 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400' :
                                  act.type === 'ATTENDANCE' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400' :
                                  'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                              }`}>
                                  {act.type === 'SUBMISSION' ? <FileText size={18} /> :
                                   act.type === 'ALERT' ? <AlertTriangle size={18} /> :
                                   act.type === 'ATTENDANCE' ? <CheckCircle size={18} /> :
                                   <ActivityIcon size={18} />}
                              </div>
                              <div>
                                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">{act.title}</h4>
                                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{act.description}</p>
                                  <p className="text-[10px] font-bold text-slate-400 mt-1.5 uppercase tracking-wider">{act.time}</p>
                              </div>
                          </div>
                      ))}
                  </div>
                  
                  <div className="bg-gradient-to-br from-purple-600 to-indigo-600 rounded-2xl p-6 text-white shadow-xl shadow-purple-900/20 relative overflow-hidden group hover:scale-[1.02] transition-transform duration-300">
                       <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl group-hover:bg-white/20 transition-colors"></div>
                       <h3 className="font-bold text-lg relative z-10">Generate Reports</h3>
                       <p className="text-purple-100 text-sm mt-2 relative z-10 mb-6 opacity-90">Export detailed attendance and marks reports for the department.</p>
                       <Button variant="secondary" className="w-full text-purple-700 relative z-10 bg-white border-0 shadow-lg">
                           Go to Reports <ArrowRight size={16} />
                       </Button>
                  </div>
              </div>
          </div>
       </div>
    </Layout>
  );
};
