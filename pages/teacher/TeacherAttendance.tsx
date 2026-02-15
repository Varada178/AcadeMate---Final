import React, { useState, useEffect, useRef } from 'react';
import { Layout } from '../../components/Layout';
import { Card, Button, Badge, Modal, ProgressBar } from '../../components/UIComponents';
import { Student, AttendanceSession, AttendanceRecord, AttendanceStatus } from '../../types';
import { dataService, attendanceService } from '../../services/apiService';
import { useAuthStore } from '../../store/authStore';
import { 
    Calendar, Clock, Users, Camera, CheckCircle, XCircle, 
    Save, FileText, Download, Search, AlertTriangle, 
    ChevronLeft, ChevronRight, CheckSquare
} from 'lucide-react';
import dayjs from 'dayjs';

// Constants for status
const ATTENDANCE_STATUSES: { key: AttendanceStatus; label: string; color: string; bg: string }[] = [
    { key: 'PRESENT', label: 'Present', color: 'text-green-700', bg: 'bg-green-100 hover:bg-green-200' },
    { key: 'ABSENT', label: 'Absent', color: 'text-red-700', bg: 'bg-red-100 hover:bg-red-200' },
    { key: 'LATE', label: 'Late', color: 'text-yellow-700', bg: 'bg-yellow-100 hover:bg-yellow-200' },
    { key: 'EXCUSED', label: 'Leave', color: 'text-blue-700', bg: 'bg-blue-100 hover:bg-blue-200' },
];

export const TeacherAttendance = () => {
  const { user } = useAuthStore();
  const [step, setStep] = useState<'SELECT' | 'MARK'>('SELECT');
  
  // Selection State
  const [date, setDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [section, setSection] = useState('A');
  const [time, setTime] = useState('09:00');
  const [subject, setSubject] = useState('');
  
  // Data State
  const [teacherSubjects, setTeacherSubjects] = useState<string[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [attendanceData, setAttendanceData] = useState<Record<string, AttendanceRecord>>({});
  const [recentSessions, setRecentSessions] = useState<AttendanceSession[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // UI State
  const [mode, setMode] = useState<'MANUAL' | 'CAMERA'>('MANUAL');
  const [showOverwriteWarning, setShowOverwriteWarning] = useState(false);
  const [existingSession, setExistingSession] = useState<AttendanceSession | null>(null);
  
  // Camera State
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
      if (user) {
          dataService.getTeacherSubjects(user.id).then(setTeacherSubjects);
          loadHistory();
      }
  }, [user]);

  useEffect(() => {
      if (searchQuery) {
          const q = searchQuery.toLowerCase();
          setFilteredStudents(students.filter(s => 
              s.firstName.toLowerCase().includes(q) || 
              s.lastName.toLowerCase().includes(q) || 
              s.usn.toLowerCase().includes(q)
          ));
      } else {
          setFilteredStudents(students);
      }
  }, [searchQuery, students]);

  const loadHistory = async () => {
      if (user) {
          const sessions = await attendanceService.getSessions(user.id);
          setRecentSessions(sessions.slice(0, 10)); // Show last 10
      }
  };

  // --- Selection Handler ---
  const handleStartSession = async () => {
      if (!subject || !date || !time || !section || !user) return;

      // 1. Check if session already exists
      const existing = await attendanceService.checkSessionExists(user.id, subject, section, date, time);
      if (existing) {
          setExistingSession(existing);
          setShowOverwriteWarning(true);
          return;
      }

      initializeSession();
  };

  const initializeSession = async (sessionToLoad?: AttendanceSession) => {
      setShowOverwriteWarning(false);
      
      // Fetch Students for the selected section
      const classStudents = await dataService.getStudentsBySection(section);
      setStudents(classStudents);
      setFilteredStudents(classStudents);

      if (sessionToLoad) {
          // Load existing data
          const recordMap = sessionToLoad.records.reduce((acc, r) => ({ ...acc, [r.studentId]: r }), {});
          setAttendanceData(recordMap);
      } else {
          // Initialize default (All Present)
          const initialData = classStudents.reduce((acc, s) => ({
              ...acc,
              [s.id]: { studentId: s.id, status: 'PRESENT', timestamp: new Date().toISOString() } as AttendanceRecord
          }), {});
          setAttendanceData(initialData);
      }

      setStep('MARK');
  };

  const handleOverwriteConfirm = () => {
      if (existingSession) {
          initializeSession(existingSession);
      }
  };

  // --- Manual Attendance Handlers ---
  const toggleStatus = (studentId: string, status: AttendanceStatus) => {
      setAttendanceData(prev => ({
          ...prev,
          [studentId]: { ...prev[studentId], status, timestamp: new Date().toISOString() }
      }));
  };

  const markAll = (status: AttendanceStatus) => {
      const updated = { ...attendanceData };
      Object.keys(updated).forEach(id => {
          if (updated[id]) {
              updated[id] = { ...updated[id], status, timestamp: new Date().toISOString() };
          }
      });
      setAttendanceData(updated);
  };

  // --- Camera Handlers ---
  const startCamera = async () => {
      setShowCameraModal(true);
      try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (err) {
          alert("Camera access denied.");
          setShowCameraModal(false);
      }
  };

  const stopCamera = () => {
      if (videoRef.current?.srcObject) {
          (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
          videoRef.current.srcObject = null;
      }
  };

  const captureAndProcess = async () => {
      if (!videoRef.current) return;
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      canvas.getContext('2d')?.drawImage(videoRef.current, 0, 0);
      
      const blob = await new Promise<Blob | null>(r => canvas.toBlob(r, 'image/jpeg'));
      if (!blob) return;

      stopCamera();
      setIsProcessing(true);

      try {
          const detected = await attendanceService.recognizeFaces(blob, students);
          
          // Reset to Absent then merge detected
          const newAttendance: Record<string, AttendanceRecord> = { ...attendanceData };
          Object.keys(newAttendance).forEach(k => {
              if (newAttendance[k]) {
                  newAttendance[k] = { ...newAttendance[k], status: 'ABSENT' };
              }
          });
          
          detected.forEach(r => {
              if (newAttendance[r.studentId]) {
                  newAttendance[r.studentId] = { ...newAttendance[r.studentId], status: 'PRESENT', confidence: r.confidence, remarks: 'AI Verified' };
              }
          });
          
          setAttendanceData(newAttendance);
          setMode('MANUAL'); // Switch back to list view to verify
      } catch (e) {
          alert("Recognition failed");
      } finally {
          setIsProcessing(false);
          setShowCameraModal(false);
      }
  };

  // --- Save & Export ---
  const handleSave = async () => {
      if (!user) return;
      const presentCount = Object.values(attendanceData).filter((r: AttendanceRecord) => r.status === 'PRESENT' || r.status === 'LATE').length;
      
      const sessionPayload: AttendanceSession = {
          id: existingSession?.id || `as_${Date.now()}`,
          teacherId: user.id,
          subjectCode: subject,
          section,
          date,
          time,
          method: mode,
          records: Object.values(attendanceData),
          totalPresent: presentCount,
          totalAbsent: students.length - presentCount,
          createdAt: existingSession?.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString()
      };

      await attendanceService.createSession(sessionPayload);
      alert("Attendance saved successfully!");
      loadHistory();
      setStep('SELECT');
      setExistingSession(null);
  };

  const handleExport = (session: AttendanceSession) => {
      const headers = ['Student Name', 'USN', 'Status', 'Remarks', 'Time'];
      const rows = session.records.map(r => {
          const st = students.find(s => s.id === r.studentId); // In real app, fetch student details if not loaded
          return [`${st?.firstName || 'Unknown'} ${st?.lastName || ''}`, r.studentId, r.status, r.remarks || '', r.timestamp];
      });
      
      const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
      const link = document.createElement("a");
      link.href = encodeURI(csvContent);
      link.download = `Attendance_${session.subjectCode}_${session.date}.csv`;
      document.body.appendChild(link);
      link.click();
  };

  // --- UI Renderers ---

  const renderHeader = () => (
      <div className="text-center mb-8">
          <h1 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-1">BLDEA's V.P. Dr. P.G. Halakatti College of Engineering & Technology</h1>
          <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
              Attendance Management
          </h2>
      </div>
  );

  const renderSelection = () => (
      <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Card className="p-8 border-t-4 border-t-blue-600 shadow-xl">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-blue-600">
                      <Calendar size={24} />
                  </div>
                  <div>
                      <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">New Session</h3>
                      <p className="text-sm text-slate-500">Configure class details to start attendance.</p>
                  </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div>
                      <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Date</label>
                      <input 
                          type="date" 
                          className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                          value={date}
                          onChange={e => setDate(e.target.value)}
                      />
                  </div>
                  <div>
                      <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Section</label>
                      <select 
                          className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer"
                          value={section}
                          onChange={e => setSection(e.target.value)}
                      >
                          <option value="A">Section A</option>
                          <option value="B">Section B</option>
                          <option value="C">Section C</option>
                      </select>
                  </div>
                  <div>
                      <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Time Slot</label>
                      <input 
                          type="time" 
                          className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                          value={time}
                          onChange={e => setTime(e.target.value)}
                      />
                  </div>
                  <div>
                      <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Subject</label>
                      <div className="relative">
                          <select 
                              className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all appearance-none cursor-pointer"
                              value={subject}
                              onChange={e => setSubject(e.target.value)}
                          >
                              <option value="">-- Select Subject --</option>
                              {teacherSubjects.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                          <ChevronLeft className="absolute right-3 top-1/2 -translate-y-1/2 rotate-270 text-slate-400 pointer-events-none" size={16} />
                      </div>
                  </div>
              </div>

              <div className="mt-8 flex justify-end">
                  <Button 
                      onClick={handleStartSession} 
                      disabled={!subject || !date || !time}
                      className="px-8 py-3 text-sm bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30 text-white rounded-xl font-bold transition-all hover:scale-105 active:scale-95"
                  >
                      Start Session <ChevronRight size={16} className="ml-2" />
                  </Button>
              </div>
          </Card>

          {/* Recent Sessions */}
          <div className="mt-12">
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
                  <Clock size={20} className="text-blue-600" /> Recent Sessions
              </h3>
              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
                  <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 uppercase text-xs font-bold border-b border-slate-100 dark:border-slate-800">
                          <tr>
                              <th className="px-6 py-4">Subject</th>
                              <th className="px-6 py-4">Date / Time</th>
                              <th className="px-6 py-4">Section</th>
                              <th className="px-6 py-4 text-center">Attendance</th>
                              <th className="px-6 py-4 text-right">Actions</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {recentSessions.map(s => (
                              <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                  <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-200">{s.subjectCode}</td>
                                  <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                                      {dayjs(s.date).format('MMM D, YYYY')} <span className="text-slate-400 text-xs ml-1">({s.time})</span>
                                  </td>
                                  <td className="px-6 py-4"><Badge color="blue">{s.section}</Badge></td>
                                  <td className="px-6 py-4 text-center">
                                      <span className="font-bold text-green-600">{s.totalPresent}</span>
                                      <span className="text-slate-400 mx-1">/</span>
                                      <span className="font-bold text-slate-600 dark:text-slate-400">{s.totalPresent + s.totalAbsent}</span>
                                  </td>
                                  <td className="px-6 py-4 text-right">
                                      <button onClick={() => handleExport(s)} className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded-lg transition-colors" title="Export CSV">
                                          <Download size={18} />
                                      </button>
                                  </td>
                              </tr>
                          ))}
                          {recentSessions.length === 0 && (
                              <tr><td colSpan={5} className="p-8 text-center text-slate-500">No recent sessions found.</td></tr>
                          )}
                      </tbody>
                  </table>
              </div>
          </div>
      </div>
  );

  const renderMarking = () => (
      <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-right-8 duration-500 pb-20">
          {/* Sticky Header */}
          <div className="sticky top-0 z-30 bg-slate-50/95 dark:bg-slate-950/95 backdrop-blur-md py-4 mb-6 border-b border-slate-200 dark:border-slate-800">
              <div className="flex flex-col md:flex-row justify-between gap-4 items-center">
                  <div className="flex items-center gap-4 w-full md:w-auto">
                      <Button variant="secondary" onClick={() => setStep('SELECT')} className="rounded-full w-10 h-10 p-0 flex items-center justify-center">
                          <ChevronLeft size={20} />
                      </Button>
                      <div>
                          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                              {subject} <Badge color="blue">Sec {section}</Badge>
                          </h2>
                          <p className="text-xs text-slate-500 font-medium mt-0.5 flex items-center gap-3">
                              <span><Calendar size={12} className="inline mr-1"/> {dayjs(date).format('MMMM D, YYYY')}</span>
                              <span><Clock size={12} className="inline mr-1"/> {time}</span>
                          </p>
                      </div>
                  </div>

                  <div className="flex items-center gap-3 w-full md:w-auto">
                      <div className="flex bg-white dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
                          <button 
                              onClick={() => setMode('MANUAL')}
                              className={`px-4 py-2 rounded-md text-xs font-bold transition-all flex items-center gap-2 ${mode === 'MANUAL' ? 'bg-blue-50 text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                          >
                              <FileText size={14} /> Manual
                          </button>
                          <button 
                              onClick={() => { setMode('CAMERA'); startCamera(); }}
                              className={`px-4 py-2 rounded-md text-xs font-bold transition-all flex items-center gap-2 ${mode === 'CAMERA' ? 'bg-purple-50 text-purple-600' : 'text-slate-500 hover:text-slate-700'}`}
                          >
                              <Camera size={14} /> AI Camera
                          </button>
                      </div>
                      <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/20">
                          <Save size={18} className="mr-2" /> Save Attendance
                      </Button>
                  </div>
              </div>
          </div>

          {/* Stats & Tools */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
              <div className="lg:col-span-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="relative w-full sm:w-96">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input 
                          type="text" 
                          placeholder="Search student by Name or USN..." 
                          value={searchQuery}
                          onChange={e => setSearchQuery(e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border-none outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
                      />
                  </div>
                  <div className="flex gap-2">
                      <button onClick={() => markAll('PRESENT')} className="px-4 py-2 bg-green-50 hover:bg-green-100 text-green-700 rounded-lg text-xs font-bold transition-colors">Mark All Present</button>
                      <button onClick={() => markAll('ABSENT')} className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg text-xs font-bold transition-colors">Mark All Absent</button>
                  </div>
              </div>
              <div className="bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl p-4 text-white text-center shadow-lg">
                  <p className="text-xs font-bold uppercase opacity-80 mb-1">Present Today</p>
                  <p className="text-3xl font-black">
                      {Object.values(attendanceData).filter((r: AttendanceRecord) => r.status === 'PRESENT' || r.status === 'LATE').length}
                      <span className="text-lg font-medium opacity-60 ml-1">/ {students.length}</span>
                  </p>
              </div>
          </div>

          {/* Attendance Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 uppercase text-xs font-bold border-b border-slate-200 dark:border-slate-800">
                      <tr>
                          <th className="px-6 py-4">Student Details</th>
                          <th className="px-6 py-4 text-center">USN</th>
                          <th className="px-6 py-4 text-center">Status</th>
                          <th className="px-6 py-4 text-right">Remarks</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredStudents.map(student => {
                          const record = attendanceData[student.id];
                          if (!record) return null;
                          return (
                              <tr key={student.id} className={`group transition-colors ${record.status === 'ABSENT' ? 'bg-red-50/30 hover:bg-red-50/50' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}>
                                  <td className="px-6 py-4">
                                      <div className="flex items-center gap-3">
                                          <img src={student.avatar} alt="" className="w-10 h-10 rounded-full object-cover border border-slate-200 shadow-sm" />
                                          <div>
                                              <p className="font-bold text-slate-800 dark:text-slate-200 text-sm">{student.firstName} {student.lastName}</p>
                                              {record.confidence && (
                                                  <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-bold">
                                                      {(record.confidence * 100).toFixed(0)}% Match
                                                  </span>
                                              )}
                                          </div>
                                      </div>
                                  </td>
                                  <td className="px-6 py-4 text-center font-mono text-sm text-slate-500 font-medium">{student.usn}</td>
                                  <td className="px-6 py-4">
                                      <div className="flex justify-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg w-fit mx-auto">
                                          {ATTENDANCE_STATUSES.map(status => (
                                              <button
                                                  key={status.key}
                                                  onClick={() => toggleStatus(student.id, status.key)}
                                                  className={`w-8 h-8 flex items-center justify-center rounded-md text-xs font-bold transition-all ${
                                                      record.status === status.key 
                                                      ? `${status.bg} ${status.color} shadow-sm scale-105` 
                                                      : 'text-slate-400 hover:bg-white dark:hover:bg-slate-700'
                                                  }`}
                                                  title={status.label}
                                              >
                                                  {status.label[0]}
                                              </button>
                                          ))}
                                      </div>
                                  </td>
                                  <td className="px-6 py-4 text-right">
                                      {record.remarks ? (
                                          <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">{record.remarks}</span>
                                      ) : (
                                          <span className="text-xs text-slate-400 italic">-</span>
                                      )}
                                  </td>
                              </tr>
                          );
                      })}
                  </tbody>
              </table>
              {filteredStudents.length === 0 && (
                  <div className="p-12 text-center text-slate-500">No students found.</div>
              )}
          </div>
      </div>
  );

  return (
    <Layout>
        {renderHeader()}
        {step === 'SELECT' ? renderSelection() : renderMarking()}

        {/* Warning Modal */}
        <Modal isOpen={showOverwriteWarning} onClose={() => setShowOverwriteWarning(false)} title="Session Exists">
            <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-amber-50 text-amber-800 rounded-xl border border-amber-100">
                    <AlertTriangle size={24} className="shrink-0" />
                    <p className="text-sm">Attendance for <strong>{subject}</strong> (Sec {section}) on <strong>{date}</strong> at <strong>{time}</strong> has already been recorded.</p>
                </div>
                <p className="text-slate-600 text-sm">Do you want to update the existing attendance record?</p>
                <div className="flex justify-end gap-3 pt-2">
                    <Button variant="secondary" onClick={() => setShowOverwriteWarning(false)}>Cancel</Button>
                    <Button onClick={handleOverwriteConfirm}>Yes, Update It</Button>
                </div>
            </div>
        </Modal>

        {/* Camera Modal */}
        <Modal isOpen={showCameraModal} onClose={() => { stopCamera(); setShowCameraModal(false); }} title="AI Attendance Camera">
            <div className="space-y-4">
                <div className="relative bg-black rounded-2xl overflow-hidden aspect-video shadow-2xl">
                    <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                    {isProcessing && (
                        <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center text-white z-10 backdrop-blur-sm">
                            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mb-4 shadow-lg shadow-blue-500/50"></div>
                            <p className="font-bold text-lg animate-pulse">Identifying Students...</p>
                        </div>
                    )}
                    <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                        <div className="bg-black/50 backdrop-blur-md px-4 py-2 rounded-full text-white text-xs font-medium border border-white/20">
                            Ensure all students are visible
                        </div>
                    </div>
                </div>
                <div className="flex justify-center gap-4 pt-4">
                    <Button variant="secondary" onClick={() => { stopCamera(); setShowCameraModal(false); }}>Cancel</Button>
                    <Button onClick={captureAndProcess} disabled={isProcessing} className="bg-purple-600 hover:bg-purple-700 text-white shadow-lg px-8">
                        <Camera size={18} className="mr-2" /> Capture
                    </Button>
                </div>
            </div>
        </Modal>
    </Layout>
  );
};