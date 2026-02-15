
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Layout } from '../../components/Layout';
import { Card, Button, Badge, Modal } from '../../components/UIComponents';
import { StudentPerformanceProfile, AssessmentItem } from '../../types';
import { dataService } from '../../services/apiService';
import { useAuthStore } from '../../store/authStore';
import { 
    Download, ArrowLeft, Trophy, Users, Clock, Edit2, 
    CheckCircle, AlertTriangle, FileText, Save, X, Activity 
} from 'lucide-react';
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
    BarChart, Bar, Cell, Legend
} from 'recharts';

export const StudentPerformanceDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuthStore();
    
    const [profile, setProfile] = useState<StudentPerformanceProfile | null>(null);
    const [loading, setLoading] = useState(true);
    
    // Edit Modal State
    const [editingRecord, setEditingRecord] = useState<AssessmentItem | null>(null);
    const [editScore, setEditScore] = useState<number>(0);
    const [editReason, setEditReason] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (id) loadData();
    }, [id]);

    const loadData = async () => {
        setLoading(true);
        if (id) {
            const data = await dataService.getStudentPerformanceProfile(id);
            setProfile(data);
        }
        setLoading(false);
    };

    const handleEdit = (item: AssessmentItem) => {
        setEditingRecord(item);
        setEditScore(item.score);
        setEditReason('');
    };

    const confirmEdit = async () => {
        if (!editingRecord || !user) return;
        setIsSaving(true);
        await dataService.updateStudentScore(editingRecord.id, editScore, editReason, user);
        
        // Optimistic update
        if (profile) {
            const updatedAssessments = profile.assessments.map(a => 
                a.id === editingRecord.id ? { ...a, score: editScore, updatedBy: user.username } : a
            );
            setProfile({ ...profile, assessments: updatedAssessments });
        }
        
        setIsSaving(false);
        setEditingRecord(null);
    };

    // Mock export function
    const handleExport = (type: 'CSV' | 'PDF') => {
        alert(`Generating ${type} report for ${profile?.student.firstName}...`);
    };

    if (loading) return <Layout><div className="p-8 text-center">Loading Profile...</div></Layout>;
    if (!profile) return <Layout><div className="p-8 text-center">Student not found</div></Layout>;

    return (
        <Layout>
            <div className="space-y-8 pb-12">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                    <div className="flex items-center gap-4">
                        <Button variant="secondary" onClick={() => navigate(-1)} className="rounded-full w-10 h-10 p-0 flex items-center justify-center">
                            <ArrowLeft size={20} />
                        </Button>
                        <div>
                            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                                {profile.student.firstName} {profile.student.lastName}
                                <Badge color={profile.student.status === 'Active' ? 'green' : 'red'}>{profile.student.status || 'Active'}</Badge>
                            </h1>
                            <p className="text-slate-500 text-sm">
                                {profile.student.usn} • {profile.student.dept} • Sem {profile.student.sem} ({profile.student.section})
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="secondary" onClick={() => handleExport('CSV')} className="text-sm">
                            <FileText size={16} className="mr-2" /> CSV
                        </Button>
                        <Button onClick={() => handleExport('PDF')} className="text-sm shadow-lg">
                            <Download size={16} className="mr-2" /> Snapshot PDF
                        </Button>
                    </div>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card className="p-5 flex items-center gap-4 border-l-4 border-l-blue-500">
                        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-full text-blue-600">
                            <Activity size={24} />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-500 uppercase">Avg Score</p>
                            <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{profile.kpi.avgScore}%</p>
                        </div>
                    </Card>
                    <Card className="p-5 flex items-center gap-4 border-l-4 border-l-emerald-500">
                        <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-full text-emerald-600">
                            <CheckCircle size={24} />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-500 uppercase">Attendance</p>
                            <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{profile.kpi.attendancePercentage}%</p>
                        </div>
                    </Card>
                    <Card className="p-5 flex items-center gap-4 border-l-4 border-l-purple-500">
                        <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-full text-purple-600">
                            <Trophy size={24} />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-500 uppercase">Class Rank</p>
                            <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">#{profile.kpi.rank} <span className="text-sm text-slate-400 font-normal">/ {profile.kpi.totalStudents}</span></p>
                        </div>
                    </Card>
                    <Card className="p-5 flex items-center gap-4 border-l-4 border-l-orange-500">
                        <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-full text-orange-600">
                            <Clock size={24} />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-500 uppercase">Credits Earned</p>
                            <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{profile.kpi.creditsEarned}</p>
                        </div>
                    </Card>
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card title="Subject Performance vs Class Avg">
                        <div className="h-72">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={profile.subjectAverages}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="subject" axisLine={false} tickLine={false} tick={{fontSize: 12}} />
                                    <YAxis axisLine={false} tickLine={false} />
                                    <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '8px'}} />
                                    <Legend />
                                    <Bar dataKey="studentAvg" name="Student" fill="#3b82f6" radius={[4,4,0,0]} barSize={20} />
                                    <Bar dataKey="classAvg" name="Class Avg" fill="#cbd5e1" radius={[4,4,0,0]} barSize={20} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                    
                    <Card title="Attendance Trend (30 Days)">
                        <div className="h-72">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={profile.attendanceTrend}>
                                    <defs>
                                        <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="date" hide />
                                    <Tooltip labelFormatter={(label) => new Date(label).toLocaleDateString()} />
                                    <Area type="monotone" dataKey="present" stroke="#10b981" fillOpacity={1} fill="url(#colorPresent)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                </div>

                {/* Detailed Table */}
                <Card title="Detailed Assessment Records">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 uppercase text-xs font-semibold">
                                <tr>
                                    <th className="px-6 py-4">Subject</th>
                                    <th className="px-6 py-4">Assessment</th>
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4 text-center">Score</th>
                                    <th className="px-6 py-4 text-center">Max</th>
                                    <th className="px-6 py-4 text-center">Grade</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {profile.assessments.map((item) => (
                                    <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                                        <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-200">
                                            {item.subject} <span className="text-xs text-slate-400 ml-1">({item.subjectCode})</span>
                                        </td>
                                        <td className="px-6 py-4"><Badge color="blue">{item.type}</Badge></td>
                                        <td className="px-6 py-4 text-slate-500">{new Date(item.date).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 text-center font-bold text-slate-700 dark:text-slate-300">{item.score}</td>
                                        <td className="px-6 py-4 text-center text-slate-500">{item.maxScore}</td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`font-bold ${['S','A'].includes(item.grade) ? 'text-emerald-600' : 'text-blue-600'}`}>
                                                {item.grade}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Button variant="ghost" className="h-8 w-8 p-0" onClick={() => handleEdit(item)}>
                                                <Edit2 size={16} />
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>

                {/* Edit Modal */}
                <Modal isOpen={!!editingRecord} onClose={() => setEditingRecord(null)} title="Edit Assessment Score">
                    <div className="space-y-4">
                        <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-800 mb-4">
                            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{editingRecord?.subject} - {editingRecord?.type}</p>
                            <p className="text-xs text-slate-500">Original Score: {editingRecord?.score} / {editingRecord?.maxScore}</p>
                        </div>

                        <div>
                            <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">New Score</label>
                            <input 
                                type="number" 
                                className="w-full border p-2 rounded-lg bg-white dark:bg-slate-950 dark:border-slate-700"
                                value={editScore}
                                onChange={e => setEditScore(Number(e.target.value))}
                                max={editingRecord?.maxScore}
                                min={0}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Reason for Change (Audit Log)</label>
                            <textarea 
                                className="w-full border p-2 rounded-lg bg-white dark:bg-slate-950 dark:border-slate-700 h-24 resize-none"
                                placeholder="e.g. Re-evaluation request approved..."
                                value={editReason}
                                onChange={e => setEditReason(e.target.value)}
                            />
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                            <Button variant="secondary" onClick={() => setEditingRecord(null)}>Cancel</Button>
                            <Button onClick={confirmEdit} disabled={!editReason || isSaving}>
                                {isSaving ? 'Saving...' : 'Confirm Update'}
                            </Button>
                        </div>
                    </div>
                </Modal>
            </div>
        </Layout>
    );
};
