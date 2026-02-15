
import React, { useEffect, useState } from 'react';
import { Layout } from '../../components/Layout';
import { Card, StatsCard, Button, Badge } from '../../components/UIComponents';
import { Users, BookOpen, CheckCircle, AlertCircle, Calendar, UserCheck, BarChart3, FileText, Plus } from 'lucide-react';
import { dataService, auditService } from '../../services/apiService';
import { AuditLog } from '../../types';
import { useNavigate } from 'react-router-dom';

export const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>({ students: 0, teachers: 0, courses: 0, activeAssignments: 0 });
  const [logs, setLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    dataService.getDashboardStats().then(setStats);
    auditService.getLogs().then(l => setLogs(l.slice(0, 5)));
  }, []);

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Dashboard</h1>
            <p className="text-slate-500">System overview and quick management.</p>
          </div>
          <div className="flex gap-3">
             <Button onClick={() => navigate('/admin/analytics')} variant="outline" className="text-sm">
                <BarChart3 size={16} /> Analytics
             </Button>
             <Button onClick={() => navigate('/admin/reports')} className="text-sm shadow-lg shadow-blue-500/20">
                <Plus size={16} /> Create Announcement
             </Button>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard title="Total Students" value={stats.students} icon={<Users size={24} />} color="text-blue-600" />
          <StatsCard title="Total Faculty" value={stats.teachers} icon={<Briefcase size={24} />} color="text-purple-600" />
          <StatsCard title="Today's Attendance" value="92%" icon={<UserCheck size={24} />} color="text-emerald-600" />
          <StatsCard title="Upcoming Events" value="3" icon={<Calendar size={24} />} color="text-orange-600" />
        </div>

        {/* Quick Actions & Recent Logs */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            
            {/* Quick Actions Panel */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <button onClick={() => navigate('/admin/students')} className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all text-left group">
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg w-fit mb-3 text-blue-600 group-hover:scale-110 transition-transform">
                        <Users size={20} />
                    </div>
                    <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm">View Students</h3>
                    <p className="text-xs text-slate-500 mt-1">Manage enrollments</p>
                </button>
                <button onClick={() => navigate('/admin/faculty')} className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all text-left group">
                    <div className="bg-purple-50 dark:bg-purple-900/20 p-3 rounded-lg w-fit mb-3 text-purple-600 group-hover:scale-110 transition-transform">
                        <Briefcase size={20} />
                    </div>
                    <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm">View Faculty</h3>
                    <p className="text-xs text-slate-500 mt-1">Manage staff</p>
                </button>
                <button onClick={() => navigate('/admin/analytics')} className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all text-left group">
                    <div className="bg-emerald-50 dark:bg-emerald-900/20 p-3 rounded-lg w-fit mb-3 text-emerald-600 group-hover:scale-110 transition-transform">
                        <BarChart3 size={20} />
                    </div>
                    <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm">Analytics</h3>
                    <p className="text-xs text-slate-500 mt-1">Check performance</p>
                </button>
                <button onClick={() => navigate('/admin/reports')} className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all text-left group">
                    <div className="bg-orange-50 dark:bg-orange-900/20 p-3 rounded-lg w-fit mb-3 text-orange-600 group-hover:scale-110 transition-transform">
                        <FileText size={20} />
                    </div>
                    <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm">Reports</h3>
                    <p className="text-xs text-slate-500 mt-1">Send updates</p>
                </button>
            </div>

            <Card title="Recent System Activity">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-slate-600">
                  <thead className="text-xs text-slate-500 uppercase bg-slate-50 dark:bg-slate-950">
                    <tr>
                      <th className="px-4 py-3">Actor</th>
                      <th className="px-4 py-3">Action</th>
                      <th className="px-4 py-3">Target</th>
                      <th className="px-4 py-3">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log) => (
                      <tr key={log.id} className="border-b border-slate-50 dark:border-slate-800 last:border-none">
                        <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">{log.actorName}</td>
                        <td className="px-4 py-3"><Badge color="blue">{log.action}</Badge></td>
                        <td className="px-4 py-3 dark:text-slate-400">{log.target}</td>
                        <td className="px-4 py-3 text-slate-400 text-xs">{log.timestamp}</td>
                      </tr>
                    ))}
                    {logs.length === 0 && (
                        <tr><td colSpan={4} className="text-center py-4 text-slate-500">No recent activity.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <Card title="System Health">
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <span className="text-slate-600 dark:text-slate-400">Server Uptime</span>
                        <span className="font-mono font-bold text-slate-800 dark:text-slate-200">99.98%</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-slate-600 dark:text-slate-400">DB Latency</span>
                        <span className="font-mono font-bold text-emerald-600">24ms</span>
                    </div>
                    <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-600 dark:text-slate-400">Storage Usage</span>
                            <span className="text-slate-800 dark:text-slate-200 font-bold">45%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-500 w-[45%]"></div>
                        </div>
                    </div>
                </div>
            </Card>
            
            <Card title="Pending Approvals">
                <div className="flex flex-col gap-3 text-center py-8">
                    <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-full w-12 h-12 flex items-center justify-center mx-auto text-slate-400">
                        <CheckCircle size={24} />
                    </div>
                    <p className="text-slate-500 text-sm">All approvals are up to date.</p>
                </div>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
};
import { Briefcase } from 'lucide-react';
