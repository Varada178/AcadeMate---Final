
import React, { useState, useEffect } from 'react';
import { Layout } from '../../components/Layout';
import { Card, Button } from '../../components/UIComponents';
import { useAuthStore } from '../../store/authStore';
import { dataService } from '../../services/apiService';
import { Report, Student, Teacher } from '../../types';
import { Send, FileText, Download, User, Search, CheckCircle } from 'lucide-react';

export const TeacherReports = () => {
  const { user } = useAuthStore();
  const [recipientType, setRecipientType] = useState<'STUDENT' | 'TEACHER'>('STUDENT');
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [sentReports, setSentReports] = useState<Report[]>([]);
  
  // Form
  const [selectedRecipientId, setSelectedRecipientId] = useState('');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
      dataService.getAllStudents().then(setStudents);
      dataService.getAllTeachers().then(setTeachers);
      if(user) {
          dataService.getReports(user.id).then(setSentReports);
      }
  }, [user]);

  const handleSend = async () => {
      if(!user || !selectedRecipientId || !title || !message) return;
      
      setIsSending(true);
      const recipientName = recipientType === 'STUDENT' 
          ? students.find(s => s.id === selectedRecipientId)?.firstName 
          : teachers.find(t => t.id === selectedRecipientId)?.firstName;

      const payload: Report = {
          id: `rep_${Date.now()}`,
          senderId: user.id,
          senderRole: 'TEACHER',
          recipientType,
          recipientId: selectedRecipientId,
          recipientName: recipientName,
          title,
          message,
          createdAt: new Date().toISOString()
      };

      await dataService.sendReport(payload);
      setSentReports([payload, ...sentReports]);
      
      // Reset
      setTitle('');
      setMessage('');
      setSelectedRecipientId('');
      setIsSending(false);
      alert('Report sent successfully.');
  };

  return (
    <Layout>
        <div className="max-w-4xl mx-auto pb-12 space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Send Reports</h1>
                <p className="text-slate-500">Send notices, warnings, or updates to students and faculty.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Form Column */}
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <div className="space-y-5">
                            <div>
                                <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">Recipient Type</label>
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input type="radio" name="rtype" checked={recipientType === 'STUDENT'} onChange={() => setRecipientType('STUDENT')} className="w-4 h-4 text-blue-600" />
                                        <span className="text-sm font-medium">Student</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input type="radio" name="rtype" checked={recipientType === 'TEACHER'} onChange={() => setRecipientType('TEACHER')} className="w-4 h-4 text-blue-600" />
                                        <span className="text-sm font-medium">Colleague / HOD</span>
                                    </label>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">Select Recipient</label>
                                <select 
                                    className="w-full p-3 border rounded-xl bg-slate-50 dark:bg-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                                    value={selectedRecipientId}
                                    onChange={(e) => setSelectedRecipientId(e.target.value)}
                                >
                                    <option value="">-- Select --</option>
                                    {recipientType === 'STUDENT' 
                                        ? students.map(s => <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.usn})</option>)
                                        : teachers.map(t => <option key={t.id} value={t.id}>{t.firstName} {t.lastName} ({t.department})</option>)
                                    }
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">Title</label>
                                <input 
                                    className="w-full p-3 border rounded-xl bg-slate-50 dark:bg-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="e.g. Attendance Warning"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">Message</label>
                                <textarea 
                                    className="w-full p-3 border rounded-xl bg-slate-50 dark:bg-slate-900 h-32 outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Type your message here..."
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">Attachment (Optional)</label>
                                <input type="file" className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                            </div>

                            <div className="pt-4">
                                <Button className="w-full justify-center shadow-lg" onClick={handleSend} disabled={isSending}>
                                    {isSending ? 'Sending...' : <><Send size={18} className="mr-2" /> Send Report</>}
                                </Button>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* History Column */}
                <div className="lg:col-span-1">
                    <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-4">My Sent Reports</h3>
                    <div className="space-y-3 max-h-[600px] overflow-y-auto custom-scrollbar">
                        {sentReports.map(report => (
                            <div key={report.id} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
                                <div className="flex justify-between items-start mb-2">
                                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${report.recipientType === 'STUDENT' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                                        To {report.recipientType}
                                    </span>
                                    <span className="text-xs text-slate-400">{new Date(report.createdAt).toLocaleDateString()}</span>
                                </div>
                                <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">{report.title}</h4>
                                <p className="text-xs text-slate-500 mt-1">To: {report.recipientName || report.recipientId}</p>
                                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                                    <button className="text-xs font-bold text-blue-600 hover:underline">View Message</button>
                                    {report.attachmentUrl && <Download size={14} className="text-slate-400" />}
                                </div>
                            </div>
                        ))}
                        {sentReports.length === 0 && (
                            <div className="text-center text-slate-400 text-sm py-10">No reports sent yet.</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    </Layout>
  );
};
