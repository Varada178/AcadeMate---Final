
import React, { useEffect, useState } from 'react';
import { Layout } from '../../components/Layout';
import { Card, Button, Modal, Badge } from '../../components/UIComponents';
import { Student, SubjectPerformance } from '../../types';
import { dataService } from '../../services/apiService';
import { Search, Plus, Trash2, GraduationCap, BookOpen, Edit, Eye, Filter, Save, ChevronDown, Users } from 'lucide-react';

export const AdminStudents = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Filters
  const [semesterFilter, setSemesterFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [attendanceRange, setAttendanceRange] = useState({ min: 0, max: 100 });
  const [marksRange, setMarksRange] = useState({ min: 0, max: 100 });

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  // Selected
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [studentPerformance, setStudentPerformance] = useState<SubjectPerformance[]>([]);

  // Form State
  const [newStudent, setNewStudent] = useState<Partial<Student>>({
      firstName: '', lastName: '', email: '', usn: '', dept: '', sem: 1, section: 'A', status: 'Active', phone: ''
  });

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
      filterData();
  }, [students, searchQuery, semesterFilter, statusFilter, attendanceRange, marksRange]);

  const loadStudents = async () => {
      const data = await dataService.getAllStudents();
      setStudents(data);
  };

  const filterData = () => {
      let temp = students;
      
      if (searchQuery) {
          const q = searchQuery.toLowerCase();
          temp = temp.filter(s => 
            s.firstName.toLowerCase().includes(q) || 
            s.lastName.toLowerCase().includes(q) || 
            s.email.toLowerCase().includes(q) ||
            s.usn.toLowerCase().includes(q)
          );
      }

      if (semesterFilter !== 'All') {
          temp = temp.filter(s => s.sem.toString() === semesterFilter);
      }

      if (statusFilter !== 'All') {
          temp = temp.filter(s => s.status === statusFilter);
      }

      temp = temp.filter(s => s.attendanceTotal >= attendanceRange.min && s.attendanceTotal <= attendanceRange.max);
      
      setFilteredStudents(temp);
  };

  const handleDelete = async (id: string) => {
      if (confirm('Are you sure you want to delete this student record? This action cannot be undone.')) {
          await dataService.deleteStudent(id);
          loadStudents();
      }
  };

  const handleAddStudent = async () => {
      if (!newStudent.firstName || !newStudent.usn || !newStudent.email) return;
      
      const studentPayload: Student = {
          id: `s_${Date.now()}`,
          username: newStudent.usn || '',
          role: 'STUDENT',
          firstName: newStudent.firstName || '',
          lastName: newStudent.lastName || '',
          email: newStudent.email || '',
          usn: newStudent.usn || '',
          dept: newStudent.dept || 'CSE',
          sem: newStudent.sem || 1,
          section: newStudent.section || 'A',
          cgpa: 0,
          attendanceTotal: 0,
          dob: '2000-01-01',
          status: (newStudent.status as any) || 'Active',
          phone: newStudent.phone || '',
          avatar: `https://ui-avatars.com/api/?name=${newStudent.firstName}+${newStudent.lastName}&background=random`
      };

      await dataService.createStudent(studentPayload);
      setIsModalOpen(false);
      setNewStudent({ firstName: '', lastName: '', email: '', usn: '', dept: '', sem: 1, section: 'A', status: 'Active' });
      loadStudents();
  };

  const handleUpdateStudent = async () => {
      if (!selectedStudent || !newStudent.firstName) return;
      await dataService.updateStudentProfile(selectedStudent.id, newStudent);
      setIsEditModalOpen(false);
      loadStudents();
  };

  const openViewModal = async (student: Student) => {
      setSelectedStudent(student);
      const perf = await dataService.getStudentPerformance(student.id);
      setStudentPerformance(perf);
      setIsViewModalOpen(true);
  };

  const openEditModal = (student: Student) => {
      setSelectedStudent(student);
      setNewStudent(student);
      setIsEditModalOpen(true);
  };

  return (
    <Layout>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
                <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Student Management</h1>
                <p className="text-slate-500">Manage student enrollments and academic records.</p>
            </div>
            <Button onClick={() => setIsModalOpen(true)} className="bg-blue-600 text-white shadow-lg shadow-blue-500/30">
                <Plus size={18} /> Add Student
            </Button>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm mb-6">
            <div className="flex flex-col lg:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                        type="text"
                        placeholder="Search students by USN, name or email..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                </div>
                <div className="flex gap-3">
                    <select 
                        value={semesterFilter} 
                        onChange={e => setSemesterFilter(e.target.value)}
                        className="pl-3 pr-8 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-blue-500 text-sm appearance-none cursor-pointer min-w-[140px]"
                    >
                        <option value="All">All Semesters</option>
                        {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>{s} Semester</option>)}
                    </select>
                    <select 
                        value={statusFilter} 
                        onChange={e => setStatusFilter(e.target.value)}
                        className="pl-3 pr-8 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-blue-500 text-sm appearance-none cursor-pointer min-w-[130px]"
                    >
                        <option value="All">All Status</option>
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                        <option value="Dropped">Dropped</option>
                    </select>
                    <Button variant="secondary" onClick={() => setShowFilters(!showFilters)} className={`px-3 ${showFilters ? 'bg-slate-200 dark:bg-slate-700' : ''}`}>
                        <Filter size={18} />
                    </Button>
                </div>
            </div>
            
            {showFilters && (
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-6 animate-in slide-in-from-top-2 duration-200">
                    <div>
                        <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Attendance Range (%)</label>
                        <div className="flex items-center gap-3">
                            <input type="number" min="0" max="100" value={attendanceRange.min} onChange={e => setAttendanceRange({...attendanceRange, min: Number(e.target.value)})} className="w-full p-2 text-sm border rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700 text-center" placeholder="Min" />
                            <span className="text-slate-400">-</span>
                            <input type="number" min="0" max="100" value={attendanceRange.max} onChange={e => setAttendanceRange({...attendanceRange, max: Number(e.target.value)})} className="w-full p-2 text-sm border rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700 text-center" placeholder="Max" />
                        </div>
                    </div>
                    {/* Note: Using CGPA x 10 approximation for Marks Range demo */}
                    <div>
                        <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Avg Marks Range (%)</label>
                        <div className="flex items-center gap-3">
                            <input type="number" min="0" max="100" value={marksRange.min} onChange={e => setMarksRange({...marksRange, min: Number(e.target.value)})} className="w-full p-2 text-sm border rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700 text-center" placeholder="Min" />
                            <span className="text-slate-400">-</span>
                            <input type="number" min="0" max="100" value={marksRange.max} onChange={e => setMarksRange({...marksRange, max: Number(e.target.value)})} className="w-full p-2 text-sm border rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700 text-center" placeholder="Max" />
                        </div>
                    </div>
                </div>
            )}
        </div>

        <Card title="Student Directory">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 uppercase text-xs font-semibold">
                        <tr>
                            <th className="px-6 py-4">Student Name</th>
                            <th className="px-6 py-4">ID</th>
                            <th className="px-6 py-4 text-center">Semester</th>
                            <th className="px-6 py-4 text-center">Attendance</th>
                            <th className="px-6 py-4 text-center">Avg Marks</th>
                            <th className="px-6 py-4 text-center">Status</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {filteredStudents.map(s => (
                            <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50 group">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <img src={s.avatar} className="w-10 h-10 rounded-full object-cover border border-slate-200" alt="" />
                                        <div>
                                            <p className="font-bold text-slate-800 dark:text-slate-200">{s.firstName} {s.lastName}</p>
                                            <p className="text-xs text-slate-500">{s.email}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 font-mono text-slate-600 dark:text-slate-400">{s.usn}</td>
                                <td className="px-6 py-4 text-center font-medium">{s.sem} <span className="text-xs text-slate-400">({s.section})</span></td>
                                <td className="px-6 py-4 text-center">
                                    <span className={`font-bold ${s.attendanceTotal < 75 ? 'text-red-500' : 'text-emerald-600'}`}>{s.attendanceTotal}%</span>
                                </td>
                                <td className="px-6 py-4 text-center font-bold text-slate-600 dark:text-slate-400">
                                    {Math.round(s.cgpa * 9.5)}%
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <Badge color={s.status === 'Active' ? 'green' : s.status === 'Dropped' ? 'red' : 'slate'}>{s.status || 'Active'}</Badge>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        <button onClick={() => openViewModal(s)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-blue-600" title="View Profile">
                                            <Eye size={16} />
                                        </button>
                                        <button onClick={() => openEditModal(s)} className="p-2 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg text-slate-400 hover:text-emerald-600" title="Edit Profile">
                                            <Edit size={16} />
                                        </button>
                                        <button onClick={() => handleDelete(s.id)} className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-slate-400 hover:text-red-600" title="Delete Student">
                                            <Trash2 size={16} />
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
                    <p>No students found matching your search.</p>
                </div>
            )}
        </Card>

        {/* Add Student Modal */}
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Student">
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">First Name</label>
                        <input 
                            className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                            value={newStudent.firstName}
                            onChange={e => setNewStudent({...newStudent, firstName: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Last Name</label>
                        <input 
                            className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                            value={newStudent.lastName}
                            onChange={e => setNewStudent({...newStudent, lastName: e.target.value})}
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Email Address</label>
                    <input 
                        className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                        type="email"
                        value={newStudent.email}
                        onChange={e => setNewStudent({...newStudent, email: e.target.value})}
                    />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Student ID (USN)</label>
                        <input 
                            className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                            value={newStudent.usn}
                            onChange={e => setNewStudent({...newStudent, usn: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Phone</label>
                        <input 
                            className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                            value={newStudent.phone}
                            onChange={e => setNewStudent({...newStudent, phone: e.target.value})}
                        />
                    </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Semester</label>
                        <input 
                            type="number"
                            className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                            value={newStudent.sem}
                            onChange={e => setNewStudent({...newStudent, sem: parseInt(e.target.value)})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Section</label>
                        <input 
                            className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                            value={newStudent.section}
                            onChange={e => setNewStudent({...newStudent, section: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Department</label>
                        <input 
                            className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                            value={newStudent.dept}
                            onChange={e => setNewStudent({...newStudent, dept: e.target.value})}
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Status</label>
                    <select 
                        className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                        value={newStudent.status}
                        onChange={e => setNewStudent({...newStudent, status: e.target.value as any})}
                    >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                        <option value="Dropped">Dropped</option>
                    </select>
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 mt-2">
                    <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                    <Button onClick={handleAddStudent}>Create Student</Button>
                </div>
            </div>
        </Modal>

        {/* Edit Student Modal */}
        <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Student Record">
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">First Name</label>
                        <input 
                            className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                            value={newStudent.firstName}
                            onChange={e => setNewStudent({...newStudent, firstName: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Last Name</label>
                        <input 
                            className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                            value={newStudent.lastName}
                            onChange={e => setNewStudent({...newStudent, lastName: e.target.value})}
                        />
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Email</label>
                        <input 
                            className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                            value={newStudent.email}
                            onChange={e => setNewStudent({...newStudent, email: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Phone</label>
                        <input 
                            className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                            value={newStudent.phone}
                            onChange={e => setNewStudent({...newStudent, phone: e.target.value})}
                        />
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Semester</label>
                        <input 
                            type="number"
                            className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                            value={newStudent.sem}
                            onChange={e => setNewStudent({...newStudent, sem: parseInt(e.target.value)})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Section</label>
                        <input 
                            className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                            value={newStudent.section}
                            onChange={e => setNewStudent({...newStudent, section: e.target.value})}
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Status</label>
                    <select 
                        className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                        value={newStudent.status}
                        onChange={e => setNewStudent({...newStudent, status: e.target.value as any})}
                    >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                        <option value="Dropped">Dropped</option>
                    </select>
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 mt-2">
                    <Button variant="secondary" onClick={() => setIsEditModalOpen(false)}>Cancel</Button>
                    <Button onClick={handleUpdateStudent}>Save Changes</Button>
                </div>
            </div>
        </Modal>

        {/* View Student Profile Modal */}
        <Modal isOpen={isViewModalOpen} onClose={() => setIsViewModalOpen(false)} title="Student Overview">
            {selectedStudent && (
                <div className="space-y-6">
                    <div className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800">
                        <img src={selectedStudent.avatar} alt="" className="w-16 h-16 rounded-full" />
                        <div>
                            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">{selectedStudent.firstName} {selectedStudent.lastName}</h2>
                            <p className="text-sm text-slate-500">{selectedStudent.usn}</p>
                            <div className="flex gap-2 mt-2">
                                <Badge color="blue">{selectedStudent.dept}</Badge>
                                <Badge color={selectedStudent.status === 'Active' ? 'green' : 'red'}>{selectedStudent.status}</Badge>
                            </div>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800 text-center">
                            <p className="text-xs text-blue-600 uppercase font-bold mb-1">Attendance</p>
                            <p className="text-2xl font-bold text-blue-800 dark:text-blue-300">{selectedStudent.attendanceTotal}%</p>
                        </div>
                        <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-100 dark:border-emerald-800 text-center">
                            <p className="text-xs text-emerald-600 uppercase font-bold mb-1">CGPA</p>
                            <p className="text-2xl font-bold text-emerald-800 dark:text-emerald-300">{selectedStudent.cgpa}</p>
                        </div>
                    </div>

                    <div>
                        <h4 className="font-bold text-sm text-slate-700 dark:text-slate-300 mb-2">Contact Info</h4>
                        <div className="space-y-2 text-sm">
                            <p className="flex justify-between"><span className="text-slate-500">Email:</span> <span className="font-medium dark:text-slate-200">{selectedStudent.email}</span></p>
                            <p className="flex justify-between"><span className="text-slate-500">Phone:</span> <span className="font-medium dark:text-slate-200">{selectedStudent.phone || 'N/A'}</span></p>
                            <p className="flex justify-between"><span className="text-slate-500">Parent Phone:</span> <span className="font-medium dark:text-slate-200">{selectedStudent.fatherPhone || 'N/A'}</span></p>
                        </div>
                    </div>

                    <div className="flex justify-end pt-2">
                        <Button variant="secondary" onClick={() => setIsViewModalOpen(false)}>Close</Button>
                    </div>
                </div>
            )}
        </Modal>
    </Layout>
  );
};
