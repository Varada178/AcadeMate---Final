
import React, { useEffect, useState } from 'react';
import { Layout } from '../../components/Layout';
import { Card, ProgressBar } from '../../components/UIComponents';
import { SubjectPerformance } from '../../types';
import { dataService } from '../../services/apiService';
import { useAuthStore } from '../../store/authStore';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';

export const StudentAttendance = () => {
  const { user } = useAuthStore();
  const [performance, setPerformance] = useState<SubjectPerformance[]>([]);

  useEffect(() => {
    if(user?.id) dataService.getStudentPerformance(user.id).then(setPerformance);
  }, [user]);

  return (
    <Layout>
       <div className="space-y-8">
        <div className="flex justify-between items-center">
             <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-200">Attendance Analytics</h1>
             <div className="text-sm text-slate-500">
                Required: <span className="font-bold text-slate-800 dark:text-slate-200">75%</span>
             </div>
        </div>

        <div className="h-80 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
            <h3 className="text-lg font-bold mb-4 text-slate-800 dark:text-slate-200">Subject-wise Overview</h3>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={performance} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="subjectCode" tick={{fontSize: 12}} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} hide />
                    <Tooltip 
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        cursor={{fill: 'transparent'}}
                    />
                    <Bar dataKey="attendance.percentage" radius={[4, 4, 0, 0]} barSize={40}>
                        {performance.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.attendance.percentage < 75 ? '#ef4444' : '#3b82f6'} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {performance.map(sub => (
                <Card key={sub.subjectCode}>
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h4 className="font-bold text-slate-800 dark:text-slate-200">{sub.subjectName}</h4>
                            <p className="text-xs text-slate-500">{sub.subjectCode} • {sub.credits} Credits</p>
                        </div>
                        <div className={`text-center px-3 py-1 rounded-lg ${sub.attendance.percentage < 75 ? 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400' : 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400'}`}>
                            <span className="block text-xl font-bold">{sub.attendance.percentage}%</span>
                        </div>
                    </div>
                    
                    <ProgressBar value={sub.attendance.percentage} color={sub.attendance.percentage < 75 ? 'bg-red-500' : 'bg-emerald-500'} />
                    
                    <div className="mt-4 flex justify-between text-sm">
                        <div className="text-center">
                            <p className="text-slate-400 text-xs uppercase tracking-wider">Attended</p>
                            <p className="font-bold text-slate-700 dark:text-slate-300">{sub.attendance.attended}</p>
                        </div>
                        <div className="text-center">
                            <p className="text-slate-400 text-xs uppercase tracking-wider">Total Classes</p>
                            <p className="font-bold text-slate-700 dark:text-slate-300">{sub.attendance.total}</p>
                        </div>
                        <div className="text-center">
                            <p className="text-slate-400 text-xs uppercase tracking-wider">Absent</p>
                            <p className="font-bold text-slate-700 dark:text-slate-300">{sub.attendance.total - sub.attendance.attended}</p>
                        </div>
                    </div>

                    {sub.attendance.percentage < 75 && (
                        <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/10 rounded text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
                            <div className="w-1.5 h-1.5 bg-red-500 rounded-full"></div>
                            Need to attend next {Math.ceil(((0.75 * sub.attendance.total) - sub.attendance.attended) / 0.25)} classes to reach 75%
                        </div>
                    )}
                </Card>
            ))}
        </div>
       </div>
    </Layout>
  );
};
