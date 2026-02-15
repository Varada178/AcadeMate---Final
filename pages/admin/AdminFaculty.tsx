
import React, { useEffect, useState } from 'react';
import { Layout } from '../../components/Layout';
import { Card, Button, Modal, Badge } from '../../components/UIComponents';
import { Teacher } from '../../types';
import { dataService } from '../../services/apiService';
import { Search, Plus, Trash2, Mail, Briefcase, Users, Eye, Filter, Edit2, Save, X } from 'lucide-react';

export const AdminFaculty = () => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [filteredTeachers, setFilteredTeachers] = useState<Teacher[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  // Filter States
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Selection
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);

  // Form State
  const [newTeacher, setNewTeacher] = useState<Partial<Teacher>>({
      firstName: '', lastName: '', email: '', teacherId: '', department: '', subjects: [], status: 'Active'
  });
  const [subjectsInput, setSubjectsInput] = useState('');

  useEffect(() => {
    loadTeachers();
  }, []);

  useEffect(() => {
      filterData();
  }, [teachers, searchQuery, deptFilter, statusFilter]);

  const loadTeachers = async () => {
      const data = await dataService.getAllTeachers();
      setTeachers(data);
  };

  const filterData = () => {
      let temp = teachers;
      
      if (searchQuery) {
          const q = searchQuery.toLowerCase();
          temp = temp.filter(t => 
            t.firstName.toLowerCase().includes(q) || 
            t.lastName.toLowerCase().includes(q) || 
            t.email.toLowerCase().includes(q) ||
            t.teacherId.toLowerCase().includes(q)
          );
      }

      if (deptFilter !== 'All') {
          temp = temp.filter(t => t.department === deptFilter);
      }

      if (statusFilter !== 'All') {
          temp = temp.filter(t => t.status === statusFilter);
      }

      setFilteredTeachers(temp);
  };

  const handleDelete = async (id: string) => {
      if (confirm('Are you sure you want to remove this faculty member? This action cannot be undone.')) {
          await dataService.deleteTeacher(id);
          loadTeachers();
      }
  };

  const handleAddTeacher = async () => {
      if (!newTeacher.firstName || !newTeacher.email || !newTeacher.teacherId) return;
      
      const teacherPayload: Teacher = {
          id: `t_${Date.now()}`,
          username: newTeacher.teacherId || '',
          role: 'TEACHER',
          firstName: newTeacher.firstName || '',
          lastName: newTeacher.lastName || '',
          email: newTeacher.email || '',
          teacherId: newTeacher.teacherId || '',
          department: newTeacher.department || 'General',
          subjects: subjectsInput.split(',').map(s => s.trim()).filter(s => s),
          status: (newTeacher.status as any) || 'Active',
          joiningDate: new Date().toISOString().split('T')[0],
          avatar: `https://ui-avatars.com/api/?name=${newTeacher.firstName}+${newTeacher.lastName}&background=random`
      };

      await dataService.createTeacher(teacherPayload);
      setIsModalOpen(false);
      setNewTeacher({ firstName: '', lastName: '', email: '', teacherId: '', department: '', subjects: [], status: 'Active' });
      setSubjectsInput('');
      loadTeachers();
  };

  const handleUpdateTeacher = async () => {
      if (!selectedTeacher || !newTeacher.firstName) return;
      
      const updatedData = {
          ...newTeacher,
          subjects: subjectsInput.split(',').map(s => s.trim()).filter(s => s)
      };

      await dataService.updateTeacherProfile(selectedTeacher.id, updatedData);
      setIsEditModalOpen(false);
      loadTeachers();
  };

  const openEditModal = (teacher: Teacher) => {
      setSelectedTeacher(teacher);
      setNewTeacher(teacher);
      setSubjectsInput(teacher.subjects.join(', '));
      setIsEditModalOpen(true);
  };

  const openViewModal = (teacher: Teacher) => {
      setSelectedTeacher(teacher);
      setIsViewModalOpen(true);
  };

  return (
    <Layout>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
                <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Faculty Management</h1>
                <p className="text-slate-500">Manage teacher profiles, departments, and assignments.</p>
            </div>
            <Button onClick={() => setIsModalOpen(true)} className="bg-blue-600 text-white shadow-lg shadow-blue-500/30">
                <Plus size={18} /> Add Faculty
            </Button>
        </div>

        <div className="flex flex-col lg:flex-row gap-4 mb-6 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                    type="text"
                    placeholder="Search by name, ID or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
            </div>
            <div className="flex gap-3">
                <div className="relative min-w-[160px]">
                    <select 
                        value={deptFilter} 
                        onChange={e => setDeptFilter(e.target.value)}
                        className="w-full pl-4 pr-10 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-blue-500 text-sm appearance-none cursor-pointer"
                    >
                        <option value="All">All Departments</option>
                        <option value="CSE">CSE</option>
                        <option value="ECE">ECE</option>
                        <option value="ME">ME</option>
                        <option value="CV">CV</option>
                    </select>
                    <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                </div>
                <div className="relative min-w-[140px]">
                    <select 
                        value={statusFilter} 
                        onChange={e => setStatusFilter(e.target.value)}
                        className="w-full pl-4 pr-10 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-blue-500 text-sm appearance-none cursor-pointer"
                    >
                        <option value="All">All Status</option>
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                    </select>
                    <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                </div>
            </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 uppercase text-xs font-semibold">
                        <tr>
                            <th className="px-6 py-4">Faculty Profile</th>
                            <th className="px-6 py-4">ID</th>
                            <th className="px-6 py-4">Department</th>
                            <th className="px-6 py-4">Subjects</th>
                            <th className="px-6 py-4 text-center">Status</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {filteredTeachers.map(t => (
                            <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50 group">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <img src={t.avatar} className="w-10 h-10 rounded-full object-cover border border-slate-200" alt="" />
                                        <div>
                                            <p className="font-bold text-slate-800 dark:text-slate-200">{t.firstName} {t.lastName}</p>
                                            <p className="text-xs text-slate-500">{t.email}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 font-mono text-slate-600 dark:text-slate-400">{t.teacherId}</td>
                                <td className="px-6 py-4"><Badge color="blue">{t.department}</Badge></td>
                                <td className="px-6 py-4 text-slate-600 dark:text-slate-400 max-w-xs truncate" title={t.subjects.join(', ')}>{t.subjects.join(', ')}</td>
                                <td className="px-6 py-4 text-center">
                                    <Badge color={t.status === 'Active' ? 'green' : 'slate'}>{t.status || 'Active'}</Badge>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        <button onClick={() => openViewModal(t)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-blue-600" title="View Profile">
                                            <Eye size={16} />
                                        </button>
                                        <button onClick={() => openEditModal(t)} className="p-2 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg text-slate-400 hover:text-emerald-600" title="Edit Profile">
                                            <Edit2 size={16} />
                                        </button>
                                        <button onClick={() => handleDelete(t.id)} className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-slate-400 hover:text-red-600" title="Remove Faculty">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {filteredTeachers.length === 0 && (
                <div className="p-12 text-center text-slate-500">
                    <Users size={48} className="mx-auto mb-3 opacity-20" />
                    <p>No faculty members found matching your search.</p>
                </div>
            )}
        </div>

        {/* Add Faculty Modal */}
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Faculty">
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">First Name</label>
                        <input 
                            className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
                            value={newTeacher.firstName}
                            onChange={e => setNewTeacher({...newTeacher, firstName: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Last Name</label>
                        <input 
                            className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
                            value={newTeacher.lastName}
                            onChange={e => setNewTeacher({...newTeacher, lastName: e.target.value})}
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Email Address</label>
                    <input 
                        className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
                        type="email"
                        value={newTeacher.email}
                        onChange={e => setNewTeacher({...newTeacher, email: e.target.value})}
                    />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Teacher ID</label>
                        <input 
                            className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
                            value={newTeacher.teacherId}
                            onChange={e => setNewTeacher({...newTeacher, teacherId: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Department</label>
                        <select 
                            className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
                            value={newTeacher.department}
                            onChange={e => setNewTeacher({...newTeacher, department: e.target.value})}
                        >
                            <option value="">Select...</option>
                            <option value="CSE">CSE</option>
                            <option value="ECE">ECE</option>
                            <option value="ME">ME</option>
                            <option value="CV">CV</option>
                        </select>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Phone</label>
                        <input 
                            className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
                            value={newTeacher.phone}
                            onChange={e => setNewTeacher({...newTeacher, phone: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Status</label>
                        <select 
                            className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
                            value={newTeacher.status}
                            onChange={e => setNewTeacher({...newTeacher, status: e.target.value as any})}
                        >
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Subjects (comma separated)</label>
                    <input 
                        className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g. AI, OS, DBMS"
                        value={subjectsInput}
                        onChange={e => setSubjectsInput(e.target.value)}
                    />
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 mt-2">
                    <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                    <Button onClick={handleAddTeacher}>Create Faculty</Button>
                </div>
            </div>
        </Modal>

        {/* Edit Faculty Modal */}
        <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Faculty Profile">
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">First Name</label>
                        <input 
                            className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                            value={newTeacher.firstName}
                            onChange={e => setNewTeacher({...newTeacher, firstName: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Last Name</label>
                        <input 
                            className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                            value={newTeacher.lastName}
                            onChange={e => setNewTeacher({...newTeacher, lastName: e.target.value})}
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Email</label>
                    <input 
                        className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                        value={newTeacher.email}
                        onChange={e => setNewTeacher({...newTeacher, email: e.target.value})}
                    />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Phone</label>
                        <input 
                            className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                            value={newTeacher.phone}
                            onChange={e => setNewTeacher({...newTeacher, phone: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Status</label>
                        <select 
                            className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                            value={newTeacher.status}
                            onChange={e => setNewTeacher({...newTeacher, status: e.target.value as any})}
                        >
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Subjects</label>
                    <input 
                        className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                        value={subjectsInput}
                        onChange={e => setSubjectsInput(e.target.value)}
                    />
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 mt-2">
                    <Button variant="secondary" onClick={() => setIsEditModalOpen(false)}>Cancel</Button>
                    <Button onClick={handleUpdateTeacher}>Save Changes</Button>
                </div>
            </div>
        </Modal>

        {/* View Profile Modal */}
        <Modal isOpen={isViewModalOpen} onClose={() => setIsViewModalOpen(false)} title="Faculty Profile">
            {selectedTeacher && (
                <div className="space-y-6">
                    <div className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800">
                        <img src={selectedTeacher.avatar} alt="" className="w-16 h-16 rounded-full" />
                        <div>
                            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">{selectedTeacher.firstName} {selectedTeacher.lastName}</h2>
                            <p className="text-sm text-slate-500">{selectedTeacher.designation}</p>
                            <Badge color={selectedTeacher.status === 'Active' ? 'green' : 'slate'}>{selectedTeacher.status || 'Active'}</Badge>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 border rounded-xl dark:border-slate-800">
                            <p className="text-xs text-slate-500 uppercase font-bold mb-1">Department</p>
                            <p className="font-medium dark:text-slate-200">{selectedTeacher.department}</p>
                        </div>
                        <div className="p-4 border rounded-xl dark:border-slate-800">
                            <p className="text-xs text-slate-500 uppercase font-bold mb-1">Joined</p>
                            <p className="font-medium dark:text-slate-200">{selectedTeacher.joiningDate || 'N/A'}</p>
                        </div>
                        <div className="p-4 border rounded-xl dark:border-slate-800">
                            <p className="text-xs text-slate-500 uppercase font-bold mb-1">Email</p>
                            <p className="font-medium dark:text-slate-200 break-words">{selectedTeacher.email}</p>
                        </div>
                        <div className="p-4 border rounded-xl dark:border-slate-800">
                            <p className="text-xs text-slate-500 uppercase font-bold mb-1">Phone</p>
                            <p className="font-medium dark:text-slate-200">{selectedTeacher.phone || 'N/A'}</p>
                        </div>
                    </div>

                    <div>
                        <h4 className="font-bold text-sm text-slate-700 dark:text-slate-300 mb-2">Assigned Subjects</h4>
                        <div className="flex flex-wrap gap-2">
                            {selectedTeacher.subjects.map(s => (
                                <span key={s} className="px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-xs font-bold border border-blue-100 dark:border-blue-800">
                                    {s}
                                </span>
                            ))}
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
