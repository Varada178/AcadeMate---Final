
import React, { useEffect, useState } from 'react';
import { Layout } from '../../components/Layout';
import { Button, Modal, Badge, Card, ProgressBar } from '../../components/UIComponents';
import { Student, SubjectPerformance } from '../../types';
import { dataService } from '../../services/apiService';
import { useAuthStore } from '../../store/authStore';
import { 
    Search, Filter, Download, Eye, Edit, Mail, 
    ChevronDown, Users, X, CheckCircle, Copy, 
    GraduationCap, AlertTriangle, FileText, Calendar 
} from 'lucide-react';

export const TeacherStudents = () => {
  const { user } = useAuthStore();
  
  // --- State ---
  const [students, setStudents] = useState<Student[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Filters
  const [semesterFilter, setSemesterFilter] = useState('All Semesters');
  const [statusFilter, setStatusFilter] = useState('All');
  const [attendanceRange, setAttendanceRange] = useState({ min: 0, max: 100 });
  const [cgpaRange, setCgpaRange] = useState({ min: 0, max: 10 });

  // Modals
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);
  
  // Selected Data
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [studentPerformance, setStudentPerformance] = useState<SubjectPerformance[]>([]);
  
  // Forms
  const [editForm, setEditForm] = useState<Partial<Student>>({});
  const [messageType, setMessageType] = useState<'ATTENDANCE' | 'APPRECIATION' | 'EXAM' | 'GENERAL'>('GENERAL');
  const [generatedMessage, setGeneratedMessage] = useState('');

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
    filterStudents();
  }, [searchQuery, semesterFilter, statusFilter, attendanceRange, cgpaRange, students]);

  const loadStudents = async () => {
     const data = await dataService.getAllStudents();
     setStudents(data);
  };

  const filterStudents = () => {
    let temp = students;
    
    // Text Search
    if (searchQuery) {
        const q = searchQuery.toLowerCase();
        temp = temp.filter(s => 
            s.firstName.toLowerCase().includes(q) || 
            s.lastName.toLowerCase().includes(q) || 
            s.usn.toLowerCase().includes(q) ||
            s.email.toLowerCase().includes(q)
        );
    }

    // Semester Filter
    if (semesterFilter !== 'All Semesters') {
        const sem = parseInt(semesterFilter);
        if (!isNaN(sem)) temp = temp.filter(s => s.sem === sem);
    }

    // Status Filter
    if (statusFilter !== 'All') {
        temp = temp.filter(s => s.status === statusFilter);
    }

    // Ranges
    temp = temp.filter(s => s.attendanceTotal >= attendanceRange.min && s.attendanceTotal <= attendanceRange.max);
    temp = temp.filter(s => s.cgpa >= cgpaRange.min && s.cgpa <= cgpaRange.max);

    setFilteredStudents(temp);
  };

  // --- View Handler ---
  const handleView = async (student: Student) => {
      setSelectedStudent(student);
      // Mock fetching performance data
      const perf = await dataService.getStudentPerformance(student.id);
      setStudentPerformance(perf);
      setIsViewModalOpen(true);
  };

  // --- Edit Handler ---
  const handleEdit = (student: Student) => {
      setSelectedStudent(student);
      setEditForm({ 
          status: student.status,
          sem: student.sem,
          section: student.section,
          email: student.email,
          attendanceTotal: student.attendanceTotal,
          cgpa: student.cgpa
      });
      setIsEditModalOpen(true);
  };

  const saveChanges = async () => {
      if (!selectedStudent) return;
      // Here we would call dataService.updateStudent(id, editForm)
      // For now we update local state to reflect changes immediately in the mock
      const updated = { ...selectedStudent, ...editForm };
      
      // Mock update in local list
      const updatedList = students.map(s => s.id === selectedStudent.id ? updated : s);
      setStudents(updatedList as Student[]);
      
      setIsEditModalOpen(false);
      // Show what was updated (Mock response log)
      console.log("Updated Record:", editForm);
  };

  // --- Message Handler ---
  const handleMessage = (student: Student) => {
      setSelectedStudent(student);
      setMessageType('GENERAL');
      generateMessageTemplate(student, 'GENERAL');
      setIsMessageModalOpen(true);
  };

  const generateMessageTemplate = (student: Student, type: string) => {
      const teacherName = `${user?.firstName} ${user?.lastName}`;
      const college = "BLDEA's V.P. Dr. P.G. Halakatti College";
      let body = "";

      switch(type) {
          case 'ATTENDANCE':
              body = `I noticed your attendance has dropped to ${student.attendanceTotal}%. Please meet me to discuss how we can improve this before the upcoming exams.`;
              break;
          case 'APPRECIATION':
              body = `Great job on your recent performance! Your current CGPA of ${student.cgpa} reflects your hard work. Keep it up!`;
              break;
          case 'EXAM':
              body = `This is a reminder regarding the upcoming CIE exams. Please ensure you have collected your hall ticket and reviewed the syllabus.`;
              break;
          default:
              body = `Please share an update regarding your recent project submission.`;
      }

      const msg = `Dear ${student.firstName},\n\n${body}\n\nRegards,\n${teacherName}\nFaculty, ${college}`;
      setGeneratedMessage(msg);
  };

  useEffect(() => {
      if (selectedStudent) {
          generateMessageTemplate(selectedStudent, messageType);
      }
  }, [messageType]);

  const handleExport = () => {
      alert(`Exporting ${filteredStudents.length} records to CSV...`);
  };

  return (
    <Layout>
        {/* Top Bar */}
       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
                <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Student Management</h1>
                <p className="text-slate-500">View, edit, and communicate with students.</p>
            </div>
            <div className="flex gap-3">
                <Button variant="secondary" onClick={() => setIsFilterModalOpen(true)}>
                    <Filter size={18} /> Filters
                </Button>
                <Button className="bg-green-600 hover:bg-green-700 text-white" onClick={handleExport}>
                    <Download size={18} /> Export Data
                </Button>
            </div>
        </div>

        {/* Search & Semester Filter Row */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="relative w-full md:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                    type="text" 
                    placeholder="Search by name, ID, or email..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                />
            </div>
            <div className="relative w-full md:w-64">
                <select 
                    value={semesterFilter}
                    onChange={(e) => setSemesterFilter(e.target.value)}
                    className="w-full appearance-none bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 py-2 pl-4 pr-10 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer font-medium"
                >
                    <option>All Semesters</option>
                    {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s.toString()}>{s} Semester</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
            </div>
        </div>

        {/* Students Table */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden min-h-[600px]">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50 dark:bg-slate-950 text-xs uppercase text-slate-500 font-semibold">
                        <tr>
                            <th className="px-6 py-4">Student</th>
                            <th className="px-6 py-4 text-center">Student ID</th>
                            <th className="px-6 py-4 text-center">Semester</th>
                            <th className="px-6 py-4 text-center">Attendance</th>
                            <th className="px-6 py-4 text-center">Avg Marks</th>
                            <th className="px-6 py-4 text-center">Status</th>
                            <th className="px-6 py-4 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {filteredStudents.map((s) => (
                            <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors group">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <img 
                                            src={s.avatar || `https://ui-avatars.com/api/?name=${s.firstName}+${s.lastName}&background=random`} 
                                            alt="" 
                                            className="w-9 h-9 rounded-full object-cover border border-slate-200"
                                        />
                                        <div>
                                            <p className="font-bold text-slate-800 dark:text-slate-200 text-sm">{s.firstName} {s.lastName}</p>
                                            <p className="text-xs text-slate-500 truncate max-w-[150px]" title={s.email}>{s.email || 'Not available'}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 font-mono text-sm text-slate-600 dark:text-slate-400 text-center">{s.usn}</td>
                                <td className="px-6 py-4 text-center text-sm font-medium">{s.sem} <span className="text-slate-400 text-xs">({s.section})</span></td>
                                <td className="px-6 py-4 text-center">
                                    <span className={`font-bold ${s.attendanceTotal < 75 ? 'text-red-500' : 'text-emerald-600'}`}>
                                        {s.attendanceTotal}%
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-center font-medium text-slate-700 dark:text-slate-300">
                                    {Math.round(s.cgpa * 9.5)}%
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <Badge color={s.status === 'Inactive' ? 'slate' : s.status === 'Dropped' ? 'red' : 'green'}>
                                        {s.status || 'Active'}
                                    </Badge>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex justify-center gap-2">
                                        <button 
                                            onClick={() => handleView(s)}
                                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" 
                                            title="View Profile"
                                        >
                                            <Eye size={18} />
                                        </button>
                                        <button 
                                            onClick={() => handleEdit(s)}
                                            className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" 
                                            title="Edit Record"
                                        >
                                            <Edit size={18} />
                                        </button>
                                        <button 
                                            onClick={() => handleMessage(s)}
                                            className="p-2 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors" 
                                            title="Message Student"
                                        >
                                            <Mail size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {filteredStudents.length === 0 && (
                <div className="p-12 text-center text-slate-500">
                    <Users size={48} className="mx-auto mb-3 opacity-20" />
                    <p>No students found matching your filters.</p>
                </div>
            )}
        </div>

        {/* --- Filter Modal --- */}
        <Modal isOpen={isFilterModalOpen} onClose={() => setIsFilterModalOpen(false)} title="Advanced Filters">
            <div className="space-y-6">
                <div>
                    <label className="block text-sm font-bold mb-2 text-slate-700">Student Status</label>
                    <div className="flex gap-2">
                        {['All', 'Active', 'Inactive', 'Dropped'].map(st => (
                            <button 
                                key={st}
                                onClick={() => setStatusFilter(st)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                                    statusFilter === st 
                                    ? 'bg-blue-50 border-blue-500 text-blue-700' 
                                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                                }`}
                            >
                                {st}
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-bold mb-2 text-slate-700">Attendance Range (%)</label>
                    <div className="flex items-center gap-4">
                        <input 
                            type="number" 
                            min="0" max="100" 
                            className="w-full border p-2 rounded-lg bg-slate-50 text-center"
                            value={attendanceRange.min}
                            onChange={e => setAttendanceRange({...attendanceRange, min: Number(e.target.value)})}
                        />
                        <span className="text-slate-400">to</span>
                        <input 
                            type="number" 
                            min="0" max="100" 
                            className="w-full border p-2 rounded-lg bg-slate-50 text-center"
                            value={attendanceRange.max}
                            onChange={e => setAttendanceRange({...attendanceRange, max: Number(e.target.value)})}
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-bold mb-2 text-slate-700">CGPA Range</label>
                    <div className="flex items-center gap-4">
                        <input 
                            type="number" 
                            min="0" max="10" step="0.1"
                            className="w-full border p-2 rounded-lg bg-slate-50 text-center"
                            value={cgpaRange.min}
                            onChange={e => setCgpaRange({...cgpaRange, min: Number(e.target.value)})}
                        />
                        <span className="text-slate-400">to</span>
                        <input 
                            type="number" 
                            min="0" max="10" step="0.1"
                            className="w-full border p-2 rounded-lg bg-slate-50 text-center"
                            value={cgpaRange.max}
                            onChange={e => setCgpaRange({...cgpaRange, max: Number(e.target.value)})}
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                    <Button variant="secondary" onClick={() => setIsFilterModalOpen(false)}>Close</Button>
                    <Button onClick={() => setIsFilterModalOpen(false)}>Apply Filters</Button>
                </div>
            </div>
        </Modal>

        {/* --- View Profile Modal --- */}
        <Modal isOpen={isViewModalOpen} onClose={() => setIsViewModalOpen(false)} title="Student Overview">
            {selectedStudent && (
                <div className="space-y-6">
                    {/* Header */}
                    <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <img 
                            src={selectedStudent.avatar} 
                            className="w-16 h-16 rounded-full border-2 border-white shadow-sm" 
                            alt="Profile" 
                        />
                        <div>
                            <h2 className="text-xl font-bold text-slate-800">{selectedStudent.firstName} {selectedStudent.lastName}</h2>
                            <p className="text-sm text-slate-500">{selectedStudent.email}</p>
                            <div className="flex gap-2 mt-2">
                                <Badge color="blue">{selectedStudent.dept}</Badge>
                                <Badge color="purple">Sem {selectedStudent.sem} - {selectedStudent.section}</Badge>
                            </div>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4">
                        <Card className="p-4 text-center bg-blue-50 border-blue-100">
                            <p className="text-xs text-blue-600 uppercase font-bold">Attendance</p>
                            <p className="text-3xl font-bold text-blue-800">{selectedStudent.attendanceTotal}%</p>
                        </Card>
                        <Card className="p-4 text-center bg-emerald-50 border-emerald-100">
                            <p className="text-xs text-emerald-600 uppercase font-bold">Avg Marks</p>
                            <p className="text-3xl font-bold text-emerald-800">{Math.round(selectedStudent.cgpa * 9.5)}%</p>
                        </Card>
                    </div>

                    {/* Subject Breakdown Mock */}
                    <div>
                        <h4 className="font-bold text-sm text-slate-700 mb-3 uppercase tracking-wider">Subject Performance</h4>
                        <div className="space-y-3">
                            {studentPerformance.length > 0 ? studentPerformance.map(sub => (
                                <div key={sub.subjectCode} className="flex items-center justify-between text-sm p-3 border rounded-lg">
                                    <div>
                                        <p className="font-bold text-slate-800">{sub.subjectName}</p>
                                        <p className="text-xs text-slate-500">{sub.subjectCode}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-slate-800">{sub.marks.total}%</p>
                                        <p className={`text-xs font-bold ${sub.attendance.percentage < 75 ? 'text-red-500' : 'text-green-600'}`}>
                                            {sub.attendance.percentage}% Att.
                                        </p>
                                    </div>
                                </div>
                            )) : (
                                <p className="text-slate-500 italic text-sm">No detailed performance data available.</p>
                            )}
                        </div>
                    </div>

                    <div className="flex justify-end pt-2">
                        <Button variant="outline" onClick={() => setIsViewModalOpen(false)}>Close</Button>
                    </div>
                </div>
            )}
        </Modal>

        {/* --- Edit Modal --- */}
        <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Student Record">
            <div className="space-y-5">
                <p className="text-sm text-slate-500">Update student information. Changes will be reflected immediately.</p>
                
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Status</label>
                        <select 
                            className="w-full border p-2 rounded-lg bg-slate-50"
                            value={editForm.status}
                            onChange={e => setEditForm({...editForm, status: e.target.value as any})}
                        >
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                            <option value="Dropped">Dropped</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Semester</label>
                        <select 
                            className="w-full border p-2 rounded-lg bg-slate-50"
                            value={editForm.sem}
                            onChange={e => setEditForm({...editForm, sem: Number(e.target.value)})}
                        >
                            {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Section</label>
                        <input 
                            className="w-full border p-2 rounded-lg bg-slate-50"
                            value={editForm.section}
                            onChange={e => setEditForm({...editForm, section: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Email</label>
                        <input 
                            className="w-full border p-2 rounded-lg bg-slate-50"
                            value={editForm.email}
                            onChange={e => setEditForm({...editForm, email: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Attendance %</label>
                        <input 
                            type="number" 
                            className="w-full border p-2 rounded-lg bg-slate-50"
                            value={editForm.attendanceTotal}
                            onChange={e => setEditForm({...editForm, attendanceTotal: Number(e.target.value)})}
                            max={100} min={0}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold uppercase text-slate-500 mb-1">CGPA</label>
                        <input 
                            type="number" step="0.01"
                            className="w-full border p-2 rounded-lg bg-slate-50"
                            value={editForm.cgpa}
                            onChange={e => setEditForm({...editForm, cgpa: Number(e.target.value)})}
                            max={10} min={0}
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                    <Button variant="secondary" onClick={() => setIsEditModalOpen(false)}>Cancel</Button>
                    <Button onClick={saveChanges}>Confirm Updates</Button>
                </div>
            </div>
        </Modal>

        {/* --- Message Modal --- */}
        <Modal isOpen={isMessageModalOpen} onClose={() => setIsMessageModalOpen(false)} title="Message Student">
            <div className="space-y-5">
                <div>
                    <label className="block text-sm font-bold mb-2 text-slate-700">Reason for Message</label>
                    <div className="flex flex-wrap gap-2">
                        {['GENERAL', 'ATTENDANCE', 'APPRECIATION', 'EXAM'].map((t) => (
                            <button 
                                key={t}
                                onClick={() => setMessageType(t as any)}
                                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                                    messageType === t 
                                    ? 'bg-blue-600 text-white border-blue-600 shadow-md' 
                                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                                }`}
                            >
                                {t === 'GENERAL' ? 'General Notice' : t.charAt(0) + t.slice(1).toLowerCase()}
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-bold mb-2 text-slate-700">Message Preview</label>
                    <textarea 
                        className="w-full h-40 p-3 border border-slate-200 rounded-xl bg-slate-50 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none resize-none leading-relaxed"
                        value={generatedMessage}
                        onChange={(e) => setGeneratedMessage(e.target.value)}
                    ></textarea>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                    <Button variant="secondary" onClick={() => navigator.clipboard.writeText(generatedMessage)}>
                        <Copy size={16} /> Copy to Clipboard
                    </Button>
                    <Button onClick={() => {
                        alert('Message sent via Email system (Mock)');
                        setIsMessageModalOpen(false);
                    }}>
                        <Mail size={16} /> Send Message
                    </Button>
                </div>
            </div>
        </Modal>

    </Layout>
  );
};
