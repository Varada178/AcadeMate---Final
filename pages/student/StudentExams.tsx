
import React, { useState, useMemo } from 'react';
import { Layout } from '../../components/Layout';
import { Badge } from '../../components/UIComponents';
import { Clock, Calendar, MapPin, BookOpen, Filter, ChevronDown, CheckCircle, AlertCircle, GraduationCap, ClipboardList } from 'lucide-react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

// --- 1. Deliverable: Exams JSON Array ---
const MOCK_EXAMS = [
  {
    id: "e1",
    subject: "Database Management Systems",
    examType: "CIE - 3",
    dateTime: dayjs().add(2, 'day').set('hour', 10).set('minute', 0).toISOString(),
    durationMinutes: 90,
    room: "LH-201",
    status: "upcoming",
    notes: "Syllabus: Modules 3, 4 & 5 (Normalization, SQL, Transaction Management)",
    score: null
  },
  {
    id: "e2",
    subject: "Operating Systems",
    examType: "CIE - 3",
    dateTime: dayjs().add(5, 'day').set('hour', 14).set('minute', 0).toISOString(),
    durationMinutes: 90,
    room: "LH-203",
    status: "upcoming",
    notes: "Syllabus: Process Scheduling, Deadlocks, Memory Management",
    score: null
  },
  {
    id: "e3",
    subject: "Artificial Intelligence",
    examType: "SEE",
    dateTime: dayjs().add(20, 'day').set('hour', 9).set('minute', 30).toISOString(),
    durationMinutes: 180,
    room: "Exam Hall A",
    status: "upcoming",
    notes: "Full Syllabus. Bring Hall Ticket.",
    score: null
  },
  {
    id: "e4",
    subject: "Web Technologies",
    examType: "CIE - 2",
    dateTime: "2024-03-10T10:00:00",
    durationMinutes: 90,
    room: "LH-105",
    status: "completed",
    notes: "HTML, CSS, JS Basics",
    score: 42 // out of 50
  },
  {
    id: "e5",
    subject: "Software Engineering",
    examType: "CIE - 1",
    dateTime: "2024-02-15T11:00:00",
    durationMinutes: 60,
    room: "LH-102",
    status: "completed",
    notes: "SDLC Models, Requirements Engineering",
    score: 38 // out of 50
  },
  {
    id: "e6",
    subject: "Design & Analysis of Algorithms",
    examType: "SEE",
    dateTime: "2023-12-20T09:30:00",
    durationMinutes: 180,
    room: "Exam Hall B",
    status: "completed",
    notes: "Full Syllabus",
    score: 78 // out of 100
  }
];

export const StudentExams = () => {
  const [filter, setFilter] = useState<'All' | 'Upcoming' | 'Completed' | 'CIE' | 'SEE'>('All');

  const { filteredExams, stats, nextExam } = useMemo(() => {
    const sorted = [...MOCK_EXAMS].sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());
    const upcoming = sorted.filter(e => new Date(e.dateTime) > new Date());
    const next = upcoming.length > 0 ? upcoming[0] : null;
    const completedExams = MOCK_EXAMS.filter(e => e.status === 'completed');
    const totalScore = completedExams.reduce((acc, curr) => {
        const max = curr.examType.includes('SEE') ? 100 : 50;
        return acc + ((curr.score || 0) / max) * 100;
    }, 0);
    const avgScore = completedExams.length ? Math.round(totalScore / completedExams.length) : 0;

    let filtered = sorted;
    if (filter === 'Upcoming') filtered = sorted.filter(e => e.status === 'upcoming');
    if (filter === 'Completed') filtered = sorted.filter(e => e.status === 'completed');
    if (filter === 'CIE') filtered = sorted.filter(e => e.examType.includes('CIE'));
    if (filter === 'SEE') filtered = sorted.filter(e => e.examType.includes('SEE'));

    return {
        filteredExams: filtered,
        nextExam: next,
        stats: {
            total: MOCK_EXAMS.length,
            upcoming: upcoming.length,
            completed: completedExams.length,
            avgScore: avgScore
        }
    };
  }, [filter]);

  return (
    <Layout>
       <div className="exams-section max-w-6xl mx-auto space-y-8 pb-12">
          
          <div className="flex justify-between items-center">
              <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-200">Examinations</h1>
              <div className="relative">
                  <select 
                    value={filter}
                    onChange={(e) => setFilter(e.target.value as any)}
                    className="appearance-none pl-4 pr-10 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-orange-500/20 shadow-sm cursor-pointer"
                  >
                      <option value="All">All Exams</option>
                      <option value="Upcoming">Upcoming</option>
                      <option value="Completed">Completed</option>
                      <option value="CIE">CIE Exams</option>
                      <option value="SEE">SEE Exams</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
              </div>
          </div>

          {/* 1. Top "Next Exam" Banner - Gradient */}
          {nextExam ? (
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-orange-500 via-red-500 to-pink-600 text-white shadow-xl shadow-orange-500/20 p-6 md:p-10 animate-in slide-in-from-top-4 duration-700">
                <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
                <div className="absolute bottom-0 left-0 -ml-10 -mb-10 w-40 h-40 bg-black/10 rounded-full blur-2xl"></div>
                
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                    <div className="space-y-4">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold tracking-wider uppercase border border-white/10">
                            <Clock size={12} /> Next Up
                        </div>
                        <div>
                            <h2 className="text-3xl font-bold mb-2 drop-shadow-md">{nextExam.subject}</h2>
                            <div className="flex flex-wrap gap-x-6 gap-y-2 text-orange-50 text-sm font-medium">
                                <span className="flex items-center gap-1.5"><GraduationCap size={16} /> {nextExam.examType}</span>
                                <span className="flex items-center gap-1.5"><Calendar size={16} /> {dayjs(nextExam.dateTime).format('MMMM D, YYYY')}</span>
                                <span className="flex items-center gap-1.5"><Clock size={16} /> {dayjs(nextExam.dateTime).format('h:mm A')}</span>
                                <span className="flex items-center gap-1.5"><MapPin size={16} /> {nextExam.room}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-4 min-w-[140px] text-center">
                        <p className="text-xs text-orange-100 uppercase font-bold tracking-wider mb-1">Starts In</p>
                        <div className="text-2xl font-bold">{dayjs(nextExam.dateTime).fromNow(true)}</div>
                    </div>
                </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-gradient-to-r from-slate-700 to-slate-800 text-white p-8 text-center shadow-lg">
                <CheckCircle size={48} className="mx-auto mb-4 text-emerald-400 opacity-80" />
                <h2 className="text-2xl font-bold">You're all caught up!</h2>
                <p className="text-slate-300 mt-2">No upcoming exams scheduled at the moment.</p>
            </div>
          )}

          {/* 2. Summary Cards Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4 hover:scale-[1.02] transition-transform">
                  <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl shadow-lg shadow-blue-500/20"><ClipboardList size={20} /></div>
                  <div>
                      <div className="text-2xl font-bold text-slate-800 dark:text-slate-200">{stats.total}</div>
                      <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Exams</div>
                  </div>
              </div>
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4 hover:scale-[1.02] transition-transform">
                  <div className="p-3 bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-xl shadow-lg shadow-orange-500/20"><Clock size={20} /></div>
                  <div>
                      <div className="text-2xl font-bold text-slate-800 dark:text-slate-200">{stats.upcoming}</div>
                      <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Upcoming</div>
                  </div>
              </div>
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4 hover:scale-[1.02] transition-transform">
                  <div className="p-3 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-xl shadow-lg shadow-emerald-500/20"><CheckCircle size={20} /></div>
                  <div>
                      <div className="text-2xl font-bold text-slate-800 dark:text-slate-200">{stats.completed}</div>
                      <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Completed</div>
                  </div>
              </div>
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4 hover:scale-[1.02] transition-transform">
                  <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-xl shadow-lg shadow-purple-500/20"><GraduationCap size={20} /></div>
                  <div>
                      <div className="text-2xl font-bold text-slate-800 dark:text-slate-200">{stats.avgScore}%</div>
                      <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Avg Score</div>
                  </div>
              </div>
          </div>

          {/* 3. Exam List */}
          <div className="space-y-4 animate-in fade-in duration-500">
              <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300 pl-1">Schedule</h3>
              {filteredExams.length === 0 ? (
                  <div className="text-center py-12 bg-slate-50 dark:bg-slate-900 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
                      <p className="text-slate-500">No exams found matching filter "{filter}".</p>
                  </div>
              ) : (
                  filteredExams.map((exam) => (
                    <div 
                        key={exam.id} 
                        className={`bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all duration-300 border-l-[6px] ${
                            exam.status === 'upcoming' ? 'border-l-blue-500' : 'border-l-emerald-500'
                        }`}
                    >
                        <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <h4 className="text-lg font-bold text-slate-800 dark:text-slate-200">{exam.subject}</h4>
                                    <Badge color={exam.examType.includes('SEE') ? 'purple' : 'blue'}>{exam.examType}</Badge>
                                    <Badge color={exam.status === 'upcoming' ? 'yellow' : 'green'}>
                                        {exam.status === 'upcoming' ? 'Upcoming' : 'Completed'}
                                    </Badge>
                                </div>
                                
                                <div className="flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400 mb-3">
                                    <span className="flex items-center gap-1.5">
                                        <Calendar size={16} className="text-slate-400" /> 
                                        {dayjs(exam.dateTime).format('ddd, MMM D, YYYY')}
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <Clock size={16} className="text-slate-400" /> 
                                        {dayjs(exam.dateTime).format('h:mm A')} • {exam.durationMinutes} mins
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <MapPin size={16} className="text-slate-400" /> 
                                        {exam.room}
                                    </span>
                                </div>

                                <div className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg">
                                    <BookOpen size={14} className="mt-0.5 shrink-0 text-slate-400" />
                                    <span>{exam.notes}</span>
                                </div>
                            </div>

                            <div className="md:text-right shrink-0 flex md:flex-col gap-3 items-center md:items-end">
                                {exam.status === 'completed' && exam.score !== null && (
                                    <div className="text-center md:text-right">
                                        <p className="text-xs text-slate-400 uppercase font-bold">Score</p>
                                        <p className="text-2xl font-bold text-emerald-600">{exam.score}/{exam.examType.includes('SEE') ? 100 : 50}</p>
                                    </div>
                                )}
                                {exam.status === 'upcoming' && (
                                    <button className="px-5 py-2.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-xl text-sm font-bold hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors w-full md:w-auto">
                                        View Instructions
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                  ))
              )}
          </div>
       </div>
    </Layout>
  );
};
