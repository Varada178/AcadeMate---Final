
import React, { useEffect, useState } from 'react';
import { Layout } from '../../components/Layout';
import { Card, Badge, Button, ProgressBar } from '../../components/UIComponents';
import { useAuthStore } from '../../store/authStore';
import { Student, SubjectPerformance, TimetableEntry, Assignment, Exam } from '../../types';
import { dataService } from '../../services/apiService';
import { Clock, Calendar as CalendarIcon, Download, BookOpen, AlertTriangle, CheckCircle, GraduationCap, Mail, Phone, User as UserIcon, Hash } from 'lucide-react';
import { Link } from 'react-router-dom';

export const StudentDashboard = () => {
  const { user } = useAuthStore();
  const student = user as Student;
  const [performance, setPerformance] = useState<SubjectPerformance[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0 });

  useEffect(() => {
    if(user?.id) {
        dataService.getStudentPerformance(user.id).then(setPerformance);
        dataService.getAssignments().then(setAssignments);
        dataService.getExams().then(setExams);
    }
  }, [user]);

  const nextExam = exams.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];

  useEffect(() => {
    if(!nextExam) return;
    const timer = setInterval(() => {
        const diff = new Date(nextExam.date).getTime() - Date.now();
        if (diff > 0) {
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            setTimeLeft({ days, hours, minutes });
        }
    }, 60000);
    return () => clearInterval(timer);
  }, [nextExam]);

  const lowAttendanceSubs = performance.filter(p => p.attendance.percentage < 75);

  return (
    <Layout>
      <div className="space-y-8 pb-12">
        
        {/* Enhanced Hero Profile Card - Vibrant Gradient */}
        <div className="bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 rounded-3xl p-6 md:p-10 text-white shadow-2xl shadow-indigo-900/20 relative overflow-hidden">
            {/* Decorative Background Elements */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl mix-blend-overlay"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-400/20 rounded-full -ml-10 -mb-10 blur-2xl mix-blend-overlay"></div>
            
            <div className="relative z-10">
                <div className="flex flex-col md:flex-row items-start gap-8 md:gap-10">
                    {/* Avatar Section */}
                    <div className="flex-shrink-0 mx-auto md:mx-0 relative">
                         <div className="relative group">
                            <img 
                                src={student?.avatar || `https://ui-avatars.com/api/?name=${student?.firstName}+${student?.lastName}&background=fff&color=3b82f6&size=128`} 
                                alt="Profile" 
                                className="w-32 h-32 rounded-full border-4 border-white/20 shadow-2xl object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute bottom-2 right-2 bg-emerald-500 w-6 h-6 border-4 border-indigo-900 rounded-full shadow-lg" title="Online"></div>
                         </div>
                    </div>

                    {/* Main Info Section */}
                    <div className="flex-1 text-center md:text-left w-full">
                        <div className="flex flex-col md:flex-row md:justify-between items-center md:items-start mb-5">
                            <div>
                                <h1 className="text-4xl font-bold tracking-tight text-white drop-shadow-sm">{student?.firstName} {student?.lastName}</h1>
                                <p className="text-blue-100 font-medium text-lg flex items-center justify-center md:justify-start gap-2 mt-2 opacity-90">
                                    <GraduationCap size={20} /> {student?.dept}
                                </p>
                            </div>
                            {/* CGPA Badge */}
                            <div className="mt-6 md:mt-0 bg-white/10 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/20 text-center transform transition hover:bg-white/20 hover:scale-105 shadow-lg">
                                <p className="text-xs text-blue-200 uppercase tracking-widest font-bold">CGPA</p>
                                <p className="text-4xl font-bold text-white leading-none mt-1 drop-shadow-md">{student?.cgpa}</p>
                            </div>
                        </div>

                        {/* Chips Row */}
                        <div className="flex flex-wrap justify-center md:justify-start gap-3 text-xs font-bold text-white/90 mb-8">
                            <span className="bg-blue-900/30 backdrop-blur-sm border border-blue-400/30 px-4 py-2 rounded-full flex items-center gap-2 shadow-sm">
                                <Hash size={14} /> {student?.usn}
                            </span>
                            <span className="bg-blue-900/30 backdrop-blur-sm border border-blue-400/30 px-4 py-2 rounded-full shadow-sm">
                                Sem: {student?.sem}
                            </span>
                            <span className="bg-blue-900/30 backdrop-blur-sm border border-blue-400/30 px-4 py-2 rounded-full shadow-sm">
                                Sec: {student?.section}
                            </span>
                            {student?.batchYear && (
                                <span className="bg-purple-900/30 backdrop-blur-sm border border-purple-400/30 px-4 py-2 rounded-full flex items-center gap-2 shadow-sm">
                                    <CalendarIcon size={14} /> Batch: {student.batchYear}
                                </span>
                            )}
                        </div>

                        {/* Quick Info Strip */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-black/20 backdrop-blur-xl rounded-2xl p-5 border border-white/10 shadow-inner">
                            <div className="flex items-center gap-3 text-left">
                                <div className="p-2.5 bg-white/10 rounded-xl text-blue-200 shrink-0"><Mail size={18} /></div>
                                <div className="overflow-hidden">
                                    <p className="text-[10px] text-blue-300 uppercase tracking-wider font-bold mb-0.5">Email</p>
                                    <p className="text-sm font-semibold truncate text-white" title={student?.email}>{student?.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 text-left">
                                <div className="p-2.5 bg-white/10 rounded-xl text-blue-200 shrink-0"><Phone size={18} /></div>
                                <div>
                                    <p className="text-[10px] text-blue-300 uppercase tracking-wider font-bold mb-0.5">Phone</p>
                                    <p className="text-sm font-semibold text-white">{student?.phone || 'N/A'}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 text-left">
                                <div className="p-2.5 bg-white/10 rounded-xl text-blue-200 shrink-0"><UserIcon size={18} /></div>
                                <div>
                                    <p className="text-[10px] text-blue-300 uppercase tracking-wider font-bold mb-0.5">Mentor</p>
                                    <p className="text-sm font-semibold truncate text-white">{student?.classTeacher || 'Not Assigned'}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Next Exam Banner */}
            {nextExam && (
                <div className="lg:col-span-2 bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl p-6 text-white relative overflow-hidden border border-slate-700 shadow-lg group hover:shadow-xl transition-all">
                     <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full -mr-10 -mt-10 blur-xl"></div>
                     <div className="flex justify-between items-start relative z-10">
                        <div>
                            <div className="flex items-center gap-2 text-orange-400 font-bold text-xs tracking-wider uppercase mb-3">
                                <Clock size={14} /> Upcoming Exam
                            </div>
                            <h3 className="text-2xl font-bold mb-1">{nextExam.subject}</h3>
                            <p className="text-slate-400 text-sm font-medium">{nextExam.type} • {nextExam.room}</p>
                        </div>
                        <div className="flex gap-3">
                            <div className="text-center bg-white/10 p-3 rounded-xl min-w-[60px] backdrop-blur-sm border border-white/10">
                                <div className="text-2xl font-bold text-white">{timeLeft.days}</div>
                                <div className="text-[10px] text-slate-300 font-bold tracking-wider">DAYS</div>
                            </div>
                            <div className="text-center bg-white/10 p-3 rounded-xl min-w-[60px] backdrop-blur-sm border border-white/10">
                                <div className="text-2xl font-bold text-white">{timeLeft.hours}</div>
                                <div className="text-[10px] text-slate-300 font-bold tracking-wider">HRS</div>
                            </div>
                        </div>
                     </div>
                </div>
            )}
            
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg transition-all hover:-translate-y-1 duration-300">
                <p className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider mb-3">Overall Attendance</p>
                <div className="flex items-end gap-2 mb-4">
                    <span className={`text-4xl font-bold ${student.attendanceTotal < 75 ? 'text-red-500' : 'text-emerald-600'}`}>
                        {student.attendanceTotal}%
                    </span>
                </div>
                <ProgressBar value={student.attendanceTotal} color={student.attendanceTotal < 75 ? 'bg-red-500' : 'bg-emerald-500'} height="h-2" />
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg transition-all hover:-translate-y-1 duration-300">
                <p className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider mb-3">Assignments Pending</p>
                <div className="flex items-center justify-between">
                    <span className="text-4xl font-bold text-blue-600">{assignments.filter(a => a.status !== 'SUBMITTED').length}</span>
                    <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-xl shadow-lg shadow-blue-500/30">
                        <BookOpen size={24} />
                    </div>
                </div>
            </div>
        </div>

        {/* Low Attendance Warning */}
        {lowAttendanceSubs.length > 0 && (
            <div className="bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 border border-red-100 dark:border-red-800 p-5 rounded-2xl flex items-start gap-4 shadow-sm animate-pulse">
                <div className="p-2 bg-red-100 dark:bg-red-800/50 rounded-lg text-red-600 dark:text-red-400 shrink-0">
                    <AlertTriangle size={24} />
                </div>
                <div>
                    <h4 className="font-bold text-red-800 dark:text-red-300 text-lg">Low Attendance Warning</h4>
                    <p className="text-sm text-red-700 dark:text-red-400 mt-1">
                        You have less than 75% attendance in: <span className="font-bold underline decoration-red-400">{lowAttendanceSubs.map(s => s.subjectName).join(', ')}</span>. 
                    </p>
                </div>
            </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-8">
                
                {/* Subject Attendance Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {performance.map(sub => (
                        <Card key={sub.subjectCode} className="hover:shadow-lg transition-shadow border-slate-200 dark:border-slate-800 group">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm group-hover:text-blue-600 transition-colors">{sub.subjectName}</h4>
                                    <p className="text-xs text-slate-500 font-medium mt-0.5">{sub.subjectCode}</p>
                                </div>
                                <span className={`text-xl font-bold ${sub.attendance.percentage < 75 ? 'text-red-500' : 'text-emerald-600'}`}>
                                    {sub.attendance.percentage}%
                                </span>
                            </div>
                            <ProgressBar value={sub.attendance.percentage} color={sub.attendance.percentage < 75 ? 'text-red-500' : 'text-emerald-500'} height="h-2" />
                            <div className="mt-4 flex justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                                <span>Attended: {sub.attendance.attended}/{sub.attendance.total}</span>
                                <span className={sub.attendance.percentage < 75 ? 'text-red-600 font-bold bg-red-50 px-2 py-0.5 rounded' : 'text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded'}>
                                    {sub.attendance.percentage < 75 ? 'Critical' : 'Safe'}
                                </span>
                            </div>
                        </Card>
                    ))}
                </div>

                {/* Active Assignments */}
                <Card title="Recent Assignments" gradientHeader>
                    <div className="space-y-4">
                        {assignments.length === 0 ? (
                            <div className="text-center p-6 text-slate-500 italic">No active assignments</div>
                        ) : (
                            assignments.slice(0, 3).map(a => (
                                <div key={a.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-slate-100 dark:border-slate-800 rounded-xl gap-4 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-blue-50/50 dark:hover:bg-blue-900/10 transition-colors group">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <h4 className="font-bold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 transition-colors">{a.title}</h4>
                                            {a.status === 'LATE' && <Badge color="red">Late</Badge>}
                                            {a.status === 'SUBMITTED' && <Badge color="green">Submitted</Badge>}
                                        </div>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-2 font-medium">{a.subject} • Due {new Date(a.dueDate).toLocaleDateString()}</p>
                                        <div className="flex gap-2">
                                            <span className="bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-bold px-2 py-1 rounded">PDF</span>
                                            <span className="bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-bold px-2 py-1 rounded">10 Marks</span>
                                        </div>
                                    </div>
                                    {a.status !== 'SUBMITTED' ? (
                                        <Link to="/student/assignments">
                                            <Button className="w-full sm:w-auto text-xs h-9 shadow-md">Upload</Button>
                                        </Link>
                                    ) : (
                                        <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 text-sm font-bold bg-emerald-50 dark:bg-emerald-900/20 px-3 py-1.5 rounded-lg">
                                            <CheckCircle size={16} /> Done
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                     <div className="mt-6 text-center border-t border-slate-100 dark:border-slate-800 pt-4">
                        <Link to="/student/assignments" className="text-sm font-bold text-blue-600 hover:text-blue-700 hover:underline">View all assignments</Link>
                    </div>
                </Card>
            </div>

            {/* Right Column */}
            <div className="space-y-8">
                 {/* Mini Calendar Placeholder */}
                <Card title="Today's Schedule" gradientHeader>
                    <div className="bg-white dark:bg-slate-950 rounded-lg text-center">
                         <div className="space-y-3">
                            {/* Mock small timetable */}
                            <div className="flex gap-3 text-left p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl transition-colors cursor-pointer border border-transparent hover:border-slate-100 dark:hover:border-slate-800">
                                <div className="w-12 text-xs text-slate-400 font-mono pt-1 font-bold">09:00</div>
                                <div className="border-l-4 border-blue-500 pl-3">
                                    <p className="font-bold text-sm text-slate-800 dark:text-slate-200">Artificial Intelligence</p>
                                    <p className="text-xs text-blue-500 font-medium">Room 201</p>
                                </div>
                            </div>
                            <div className="flex gap-3 text-left p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl transition-colors cursor-pointer border border-transparent hover:border-slate-100 dark:hover:border-slate-800">
                                <div className="w-12 text-xs text-slate-400 font-mono pt-1 font-bold">10:00</div>
                                <div className="border-l-4 border-purple-500 pl-3">
                                    <p className="font-bold text-sm text-slate-800 dark:text-slate-200">Operating Systems</p>
                                    <p className="text-xs text-purple-500 font-medium">Room 201</p>
                                </div>
                            </div>
                            <div className="flex gap-3 text-left p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl transition-colors cursor-pointer border border-transparent hover:border-slate-100 dark:hover:border-slate-800">
                                <div className="w-12 text-xs text-slate-400 font-mono pt-1 font-bold">11:30</div>
                                <div className="border-l-4 border-emerald-500 pl-3">
                                    <p className="font-bold text-sm text-slate-800 dark:text-slate-200">Web Tech Lab</p>
                                    <p className="text-xs text-emerald-500 font-medium">Lab 2</p>
                                </div>
                            </div>
                         </div>
                         <Button variant="outline" className="w-full mt-5 text-xs border-slate-200">View Full Calendar</Button>
                    </div>
                </Card>

                <Card title="Quick Actions" gradientHeader>
                    <div className="grid grid-cols-2 gap-4">
                        <Link to="/student/marks" className="p-4 bg-slate-50 dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl border border-slate-100 dark:border-slate-800 text-center transition-all group hover:scale-105 hover:shadow-sm">
                             <div className="w-10 h-10 mx-auto mb-2 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center shadow-sm text-slate-400 group-hover:text-blue-500 transition-colors">
                                <GraduationCap size={20} />
                             </div>
                             <span className="text-xs font-bold text-slate-600 dark:text-slate-300 group-hover:text-blue-700">Results</span>
                        </Link>
                        <div className="p-4 bg-slate-50 dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl border border-slate-100 dark:border-slate-800 text-center transition-all group hover:scale-105 hover:shadow-sm cursor-pointer">
                             <div className="w-10 h-10 mx-auto mb-2 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center shadow-sm text-slate-400 group-hover:text-blue-500 transition-colors">
                                <Download size={20} />
                             </div>
                             <span className="text-xs font-bold text-slate-600 dark:text-slate-300 group-hover:text-blue-700">Hall Ticket</span>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
      </div>
    </Layout>
  );
};
