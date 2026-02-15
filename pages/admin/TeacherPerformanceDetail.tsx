
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Layout } from '../../components/Layout';
import { Card, Button, Badge } from '../../components/UIComponents';
import { TeacherPerformanceProfile } from '../../types';
import { dataService } from '../../services/apiService';
import { Download, ArrowLeft, TrendingUp, Users, ThumbsUp, BookOpen, Star, FileText } from 'lucide-react';
import { 
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend
} from 'recharts';

export const TeacherPerformanceDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [profile, setProfile] = useState<TeacherPerformanceProfile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) loadData();
    }, [id]);

    const loadData = async () => {
        setLoading(true);
        if (id) {
            const data = await dataService.getTeacherPerformanceProfile(id);
            setProfile(data);
        }
        setLoading(false);
    };

    if (loading) return <Layout><div className="p-8 text-center">Loading Profile...</div></Layout>;
    if (!profile) return <Layout><div className="p-8 text-center">Teacher not found</div></Layout>;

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
                                {profile.teacher.firstName} {profile.teacher.lastName}
                                <Badge color="blue">{profile.teacher.designation}</Badge>
                            </h1>
                            <p className="text-slate-500 text-sm">
                                {profile.teacher.teacherId} • {profile.teacher.department} • Joined: {profile.teacher.joiningDate}
                            </p>
                        </div>
                    </div>
                    <Button onClick={() => alert('Generating PDF Report...')} className="shadow-lg">
                        <Download size={16} className="mr-2" /> Export Performance Report
                    </Button>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card className="p-5 flex items-center gap-4">
                        <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-full text-indigo-600">
                            <TrendingUp size={24} />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-500 uppercase">Student Growth</p>
                            <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">+{profile.kpi.avgStudentImprovement}%</p>
                        </div>
                    </Card>
                    <Card className="p-5 flex items-center gap-4">
                        <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-full text-yellow-600">
                            <Star size={24} />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-500 uppercase">Avg Feedback</p>
                            <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{profile.kpi.avgFeedbackScore}<span className="text-sm text-slate-400">/5</span></p>
                        </div>
                    </Card>
                    <Card className="p-5 flex items-center gap-4">
                        <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-full text-emerald-600">
                            <ThumbsUp size={24} />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-500 uppercase">Avg Pass Rate</p>
                            <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{profile.kpi.avgPassPercentage}%</p>
                        </div>
                    </Card>
                    <Card className="p-5 flex items-center gap-4">
                        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-full text-blue-600">
                            <BookOpen size={24} />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-500 uppercase">Classes Taught</p>
                            <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{profile.kpi.classesTaught}</p>
                        </div>
                    </Card>
                </div>

                {/* Visualizations */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card title="Feedback Trend (Last 5 Months)">
                        <div className="h-72">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={profile.feedbackTrend}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="month" axisLine={false} tickLine={false} />
                                    <YAxis domain={[0, 5]} axisLine={false} tickLine={false} />
                                    <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '8px'}} />
                                    <Line type="monotone" dataKey="score" stroke="#eab308" strokeWidth={3} dot={{r: 4, fill: '#eab308'}} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    <Card title="Comparative Analysis (vs Dept Avg)">
                        <div className="h-72">
                            <ResponsiveContainer width="100%" height="100%">
                                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={profile.comparativeStats}>
                                    <PolarGrid />
                                    <PolarAngleAxis dataKey="category" />
                                    <PolarRadiusAxis angle={30} domain={[0, 100]} />
                                    <Radar name="Teacher" dataKey="teacherScore" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.4} />
                                    <Radar name="Dept Avg" dataKey="deptAvg" stroke="#94a3b8" fill="#94a3b8" fillOpacity={0.2} />
                                    <Legend />
                                    <Tooltip />
                                </RadarChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                </div>

                {/* Metrics Table */}
                <Card title="Performance Metrics">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 uppercase text-xs font-semibold">
                                <tr>
                                    <th className="px-6 py-4">Metric Category</th>
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4">Value</th>
                                    <th className="px-6 py-4">Comments</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {profile.metrics.map(metric => (
                                    <tr key={metric.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                                        <td className="px-6 py-4">
                                            <Badge color="purple">{metric.metricType.replace('_', ' ')}</Badge>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500">{new Date(metric.date).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-200">
                                            {metric.value} <span className="text-xs font-normal text-slate-400">/ {metric.max}</span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600 dark:text-slate-400 max-w-xs truncate" title={metric.comments}>
                                            {metric.comments}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
        </Layout>
    );
};
