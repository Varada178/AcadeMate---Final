
import React, { useState, useEffect } from 'react';
import { Layout } from '../../components/Layout';
import { Card, Button, Modal, Badge } from '../../components/UIComponents';
import { useAuthStore } from '../../store/authStore';
import { dataService } from '../../services/apiService';
import { Exam, ExamSubmission } from '../../types';
import { Plus, Trash2, Edit2, Clock, Calendar, Users, CheckCircle, FileText, ChevronRight, ArrowLeft } from 'lucide-react';

export const TeacherExams = () => {
  const { user } = useAuthStore();
  const [subjects, setSubjects] = useState<string[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [exams, setExams] = useState<Exam[]>([]);
  
  // Modals & Forms
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isGradingOpen, setIsGradingOpen] = useState(false);
  
  const [newExam, setNewExam] = useState<Partial<Exam>>({
      title: '', type: 'CIE1', date: '', startTime: '', endTime: '', totalMarks: 50, instructions: ''
  });

  // Grading State
  const [submissions, setSubmissions] = useState<ExamSubmission[]>([]);
  const [selectedSubmission, setSelectedSubmission] = useState<ExamSubmission | null>(null);
  const [gradingMarks, setGradingMarks] = useState(0);
  const [gradingFeedback, setGradingFeedback] = useState('');

  useEffect(() => {
      if (user) {
          dataService.getTeacherSubjects(user.id).then(setSubjects);
      }
  }, [user]);

  useEffect(() => {
      if (user && selectedSubject) {
          dataService.getExams().then(all => {
              // Filter exams for this teacher and subject
              setExams(all.filter(e => e.teacherId === user.id && e.subject === selectedSubject));
          });
      }
  }, [user, selectedSubject]);

  const handleCreateExam = async () => {
      if (!newExam.title || !newExam.date || !user) return;
      
      const examPayload: Exam = {
          id: `e_${Date.now()}`,
          subject: selectedSubject,
          teacherId: user.id,
          title: newExam.title,
          type: newExam.type as any,
          date: newExam.date || '',
          time: newExam.startTime || '10:00 AM',
          startTime: newExam.startTime,
          endTime: newExam.endTime,
          room: 'Online/Hall',
          durationMinutes: 90, // Calculate diff
          totalMarks: newExam.totalMarks || 50,
          instructions: newExam.instructions,
          status: 'DRAFT',
          submissionsCount: 0
      };

      await dataService.createExam(examPayload);
      setExams([examPayload, ...exams]);
      setIsCreateModalOpen(false);
      setNewExam({ title: '', type: 'CIE1', date: '', totalMarks: 50 });
  };

  const handlePublish = async (exam: Exam) => {
      const updated = { ...exam, status: 'PUBLISHED' as const };
      await dataService.updateExam(updated);
      setExams(exams.map(e => e.id === exam.id ? updated : e));
  };

  const handleOpenGrading = async (exam: Exam) => {
      const subs = await dataService.getExamSubmissions(exam.id);
      setSubmissions(subs);
      setIsGradingOpen(true);
  };

  const submitGrade = async () => {
      if (!selectedSubmission) return;
      await dataService.gradeExamSubmission(selectedSubmission.id, gradingMarks, gradingFeedback);
      setSubmissions(submissions.map(s => s.id === selectedSubmission.id ? { ...s, status: 'CHECKED', marksObtained: gradingMarks, feedback: gradingFeedback } : s));
      setSelectedSubmission(null);
  };

  if (!selectedSubject) {
      return (
          <Layout>
              <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
                  <div className="text-center">
                      <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2">Exam Management</h1>
                      <p className="text-slate-500">Select a subject to view and manage exams.</p>
                  </div>
                  <div className="w-full max-w-md">
                      <select 
                          className="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-lg outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                          onChange={(e) => setSelectedSubject(e.target.value)}
                          value={selectedSubject}
                      >
                          <option value="">-- Select Subject --</option>
                          {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                  </div>
              </div>
          </Layout>
      );
  }

  if (isGradingOpen) {
      return (
          <Layout>
              <div className="space-y-6">
                  <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                          <Button variant="secondary" onClick={() => setIsGradingOpen(false)}>
                              <ArrowLeft size={18} /> Back to Exams
                          </Button>
                          <div>
                              <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Grading Submissions</h1>
                              <p className="text-slate-500">{selectedSubject} • {submissions.length} Submissions</p>
                          </div>
                      </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden h-[600px] overflow-y-auto">
                          {submissions.map(sub => (
                              <div 
                                key={sub.id} 
                                onClick={() => setSelectedSubmission(sub)}
                                className={`p-4 border-b border-slate-100 dark:border-slate-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors ${selectedSubmission?.id === sub.id ? 'bg-blue-50 dark:bg-blue-900/20 border-l-4 border-l-blue-500' : ''}`}
                              >
                                  <div className="flex justify-between items-start">
                                      <div>
                                          <p className="font-bold text-slate-800 dark:text-slate-200">{sub.studentName}</p>
                                          <p className="text-xs text-slate-500">{sub.studentUsn}</p>
                                      </div>
                                      {sub.status === 'CHECKED' ? <CheckCircle size={16} className="text-green-500"/> : <Badge color="yellow">Pending</Badge>}
                                  </div>
                              </div>
                          ))}
                          {submissions.length === 0 && <div className="p-8 text-center text-slate-500">No submissions yet.</div>}
                      </div>

                      <div className="lg:col-span-2">
                          {selectedSubmission ? (
                              <Card title={`Evaluation: ${selectedSubmission.studentName}`}>
                                  <div className="space-y-6">
                                      <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800 flex justify-between items-center">
                                          <span className="text-sm font-medium">Submitted File</span>
                                          <Button variant="outline" className="text-xs" onClick={() => window.open('#', '_blank')}>
                                              <FileText size={14} /> View Answer Script
                                          </Button>
                                      </div>

                                      <div className="grid grid-cols-2 gap-6">
                                          <div>
                                              <label className="block text-sm font-bold mb-2">Marks Obtained</label>
                                              <input 
                                                  type="number" 
                                                  className="w-full p-3 rounded-lg border bg-slate-50 dark:bg-slate-900"
                                                  value={gradingMarks}
                                                  onChange={e => setGradingMarks(Number(e.target.value))}
                                              />
                                          </div>
                                          <div>
                                               <label className="block text-sm font-bold mb-2">Status</label>
                                               <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800 font-bold text-slate-500">
                                                   {selectedSubmission.status}
                                               </div>
                                          </div>
                                      </div>

                                      <div>
                                          <label className="block text-sm font-bold mb-2">Feedback</label>
                                          <textarea 
                                              className="w-full p-3 rounded-lg border bg-slate-50 dark:bg-slate-900 h-32"
                                              placeholder="Enter feedback for the student..."
                                              value={gradingFeedback}
                                              onChange={e => setGradingFeedback(e.target.value)}
                                          />
                                      </div>

                                      <div className="flex justify-end pt-4">
                                          <Button onClick={submitGrade}>Save Evaluation</Button>
                                      </div>
                                  </div>
                              </Card>
                          ) : (
                              <div className="h-full flex items-center justify-center bg-slate-50 dark:bg-slate-900 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-500">
                                  Select a student to grade
                              </div>
                          )}
                      </div>
                  </div>
              </div>
          </Layout>
      );
  }

  return (
    <Layout>
      <div className="space-y-8 pb-12">
          <div className="flex justify-between items-center">
              <div>
                  <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Exams: {selectedSubject}</h1>
                  <button onClick={() => setSelectedSubject('')} className="text-sm text-blue-600 hover:underline mt-1">Change Subject</button>
              </div>
              <Button onClick={() => setIsCreateModalOpen(true)} className="bg-blue-600 text-white shadow-lg">
                  <Plus size={18} /> Create Exam
              </Button>
          </div>

          <div className="grid grid-cols-1 gap-4">
              {exams.map(exam => (
                  <div key={exam.id} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                      <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">{exam.title}</h3>
                              <Badge color={exam.status === 'PUBLISHED' ? 'green' : 'slate'}>{exam.status}</Badge>
                              <Badge color="purple">{exam.type}</Badge>
                          </div>
                          <div className="flex gap-6 text-sm text-slate-500 dark:text-slate-400">
                              <span className="flex items-center gap-1.5"><Calendar size={16} /> {new Date(exam.date).toLocaleDateString()}</span>
                              <span className="flex items-center gap-1.5"><Clock size={16} /> {exam.time}</span>
                              <span className="flex items-center gap-1.5"><FileText size={16} /> {exam.totalMarks} Marks</span>
                          </div>
                      </div>
                      
                      <div className="flex items-center gap-3 w-full md:w-auto">
                          {exam.status === 'DRAFT' && (
                              <Button variant="outline" onClick={() => handlePublish(exam)}>Publish</Button>
                          )}
                          <Button onClick={() => handleOpenGrading(exam)} className="shadow-md">
                              <Users size={18} /> View Submissions
                          </Button>
                          <button className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                              <Trash2 size={18} />
                          </button>
                      </div>
                  </div>
              ))}
              {exams.length === 0 && (
                  <div className="text-center py-16 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 text-slate-500">
                      <FileText size={48} className="mx-auto mb-4 opacity-20" />
                      <p>No exams created for this subject yet.</p>
                  </div>
              )}
          </div>

          <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="Create New Exam">
              <div className="space-y-4">
                  <div>
                      <label className="block text-sm font-bold mb-1">Exam Title</label>
                      <input className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800" value={newExam.title} onChange={e => setNewExam({...newExam, title: e.target.value})} placeholder="e.g. Module 1 Assessment" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                      <div>
                          <label className="block text-sm font-bold mb-1">Type</label>
                          <select className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800" value={newExam.type} onChange={e => setNewExam({...newExam, type: e.target.value as any})}>
                              <option value="CIE1">CIE 1</option>
                              <option value="CIE2">CIE 2</option>
                              <option value="SEE">Final Exam</option>
                              <option value="LAB">Lab Internal</option>
                          </select>
                      </div>
                      <div>
                          <label className="block text-sm font-bold mb-1">Total Marks</label>
                          <input type="number" className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800" value={newExam.totalMarks} onChange={e => setNewExam({...newExam, totalMarks: Number(e.target.value)})} />
                      </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                      <div>
                          <label className="block text-sm font-bold mb-1">Date</label>
                          <input type="date" className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800" value={newExam.date} onChange={e => setNewExam({...newExam, date: e.target.value})} />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                          <div>
                              <label className="block text-sm font-bold mb-1">Start Time</label>
                              <input type="time" className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800" value={newExam.startTime} onChange={e => setNewExam({...newExam, startTime: e.target.value})} />
                          </div>
                          <div>
                              <label className="block text-sm font-bold mb-1">End Time</label>
                              <input type="time" className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800" value={newExam.endTime} onChange={e => setNewExam({...newExam, endTime: e.target.value})} />
                          </div>
                      </div>
                  </div>
                  <div>
                      <label className="block text-sm font-bold mb-1">Instructions</label>
                      <textarea className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 h-24" value={newExam.instructions} onChange={e => setNewExam({...newExam, instructions: e.target.value})} />
                  </div>
                  <div>
                      <label className="block text-sm font-bold mb-1">Question Paper (PDF)</label>
                      <input type="file" className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                  </div>
                  <div className="flex justify-end pt-4 border-t">
                      <Button onClick={handleCreateExam}>Create Draft</Button>
                  </div>
              </div>
          </Modal>
      </div>
    </Layout>
  );
};
