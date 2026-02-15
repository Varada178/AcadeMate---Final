
import React, { useState } from 'react';
import { Layout } from '../../components/Layout';
import { Card, Button } from '../../components/UIComponents';
import { Search, FileText, Mail, Download, CheckCircle, ArrowRight, User } from 'lucide-react';

export const AdminReports = () => {
  const [targetType, setTargetType] = useState<'STUDENT' | 'TEACHER' | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [reportType, setReportType] = useState('');
  const [generatedReport, setGeneratedReport] = useState<any>(null);

  const handleGenerate = () => {
      if (!targetType || !searchQuery || !reportType) return;
      
      // Mock Generation
      setGeneratedReport({
          to: searchQuery,
          type: reportType,
          date: new Date().toLocaleDateString(),
          content: `This is a generated ${reportType.toLowerCase()} report for ${searchQuery}. It includes detailed analytics and performance metrics as requested.`
      });
  };

  const reset = () => {
      setTargetType(null);
      setSearchQuery('');
      setReportType('');
      setGeneratedReport(null);
  };

  return (
    <Layout>
        <div className="max-w-4xl mx-auto pb-12">
            <div className="mb-8 text-center">
                <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">System Reports</h1>
                <p className="text-slate-500">Generate and send official reports to students or faculty.</p>
            </div>

            {!targetType ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <button 
                        onClick={() => setTargetType('STUDENT')}
                        className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all group text-center"
                    >
                        <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                            <User size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">Student Report</h3>
                        <p className="text-slate-500 text-sm mt-2">Attendance, Marks, Notices</p>
                    </button>
                    <button 
                        onClick={() => setTargetType('TEACHER')}
                        className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all group text-center"
                    >
                        <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                            <Briefcase size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">Faculty Report</h3>
                        <p className="text-slate-500 text-sm mt-2">Performance, Load, General</p>
                    </button>
                </div>
            ) : !generatedReport ? (
                <Card title={`Generate ${targetType === 'STUDENT' ? 'Student' : 'Faculty'} Report`}>
                    <div className="space-y-6 animate-in fade-in duration-300">
                        <div>
                            <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">
                                Search {targetType === 'STUDENT' ? 'Student' : 'Faculty'} (Name or ID)
                            </label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input 
                                    className="w-full pl-10 p-3 border rounded-xl bg-slate-50 dark:bg-slate-800 dark:border-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="e.g. 73229 or Dr. Leena"
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">Report Type</label>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                {targetType === 'STUDENT' ? (
                                    ['Attendance Report', 'Marks Card', 'Warning Notice', 'General Info', 'Custom'].map(t => (
                                        <button 
                                            key={t} 
                                            onClick={() => setReportType(t)}
                                            className={`p-3 rounded-lg border text-sm font-medium transition-all ${reportType === t ? 'bg-blue-600 text-white border-blue-600' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-50'}`}
                                        >
                                            {t}
                                        </button>
                                    ))
                                ) : (
                                    ['Performance Summary', 'Course Load', 'Official Notice', 'General Info', 'Custom'].map(t => (
                                        <button 
                                            key={t} 
                                            onClick={() => setReportType(t)}
                                            className={`p-3 rounded-lg border text-sm font-medium transition-all ${reportType === t ? 'bg-purple-600 text-white border-purple-600' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-50'}`}
                                        >
                                            {t}
                                        </button>
                                    ))
                                )}
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                            <Button variant="secondary" onClick={reset}>Cancel</Button>
                            <Button onClick={handleGenerate} disabled={!searchQuery || !reportType}>
                                Generate Preview <ArrowRight size={16} />
                            </Button>
                        </div>
                    </div>
                </Card>
            ) : (
                <div className="animate-in fade-in zoom-in-95 duration-300">
                    <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4 mb-6 flex items-center gap-3 text-green-800 dark:text-green-300">
                        <CheckCircle size={24} />
                        <span className="font-bold">Report Generated Successfully</span>
                    </div>

                    <Card className="mb-6 border-t-4 border-t-blue-600">
                        <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-800 pb-4 mb-4">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">{generatedReport.type}</h2>
                                <p className="text-sm text-slate-500">To: <span className="font-bold text-slate-800 dark:text-slate-200">{generatedReport.to}</span></p>
                            </div>
                            <span className="text-xs font-mono text-slate-400">{generatedReport.date}</span>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-lg border border-slate-100 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-mono">
                            {generatedReport.content}
                        </div>
                    </Card>

                    <div className="flex justify-center gap-4">
                        <Button variant="secondary" onClick={reset}>Create Another</Button>
                        <Button variant="outline">
                            <Download size={18} /> Download PDF
                        </Button>
                        <Button className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg">
                            <Mail size={18} /> Send Email
                        </Button>
                    </div>
                </div>
            )}
        </div>
    </Layout>
  );
};
import { Briefcase } from 'lucide-react';
