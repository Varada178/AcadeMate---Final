
import React, { useEffect, useState } from 'react';
import { Layout } from '../../components/Layout';
import { Card, Button, Badge, Modal } from '../../components/UIComponents';
import { useAuthStore } from '../../store/authStore';
import { Assignment } from '../../types';
import { dataService } from '../../services/apiService';
import { 
    Plus, Trash2, FileText, Download 
} from 'lucide-react';

export const TeacherDashboard = () => {
  const { user } = useAuthStore();
  
  // Data State
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [isAssignmentModalOpen, setIsAssignmentModalOpen] = useState(false);
  
  // Form State
  const [newAssignment, setNewAssignment] = useState({ title: '', description: '', subject: (user as any)?.subjects?.[0] || '', dueDate: '', totalMarks: 20 });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
     const fetchedAssignments = await dataService.getAssignments();
     setAssignments(fetchedAssignments);
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!user) return;
    
    const payload: Assignment = {
        id: Math.random().toString(36).substr(2, 9),
        ...newAssignment,
        teacherId: user.id,
        teacherName: `${user.firstName} ${user.lastName}`,
        files: []
    };

    await dataService.createAssignment(payload, user);
    setIsAssignmentModalOpen(false);
    loadData();
  };

  const handleDeleteAssignment = async (id: string) => {
      if(!user) return;
      await dataService.deleteAssignment(id, user);
      loadData();
  };

  const renderAssignments = () => (
    <Card title="Active Assignments" action={
        <Button onClick={() => setIsAssignmentModalOpen(true)} className="text-xs">
            <Plus size={16} /> New Assignment
        </Button>
    }>
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 uppercase bg-slate-50 dark:bg-slate-950 font-bold">
                    <tr>
                        <th className="px-4 py-3">Title</th>
                        <th className="px-4 py-3 text-center">Subject</th>
                        <th className="px-4 py-3 text-center">Due Date</th>
                        <th className="px-4 py-3 text-center">Submissions</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {assignments.map(a => (
                        <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                            <td className="px-4 py-3 font-medium">{a.title}</td>
                            <td className="px-4 py-3 text-center"><Badge color="blue">{a.subject}</Badge></td>
                            <td className="px-4 py-3 text-center text-slate-600 dark:text-slate-400">{new Date(a.dueDate).toLocaleDateString()}</td>
                            <td className="px-4 py-3 text-center text-slate-500">12/45</td>
                            <td className="px-4 py-3 text-right">
                                <button onClick={() => handleDeleteAssignment(a.id)} className="text-red-500 hover:bg-red-50 p-2 rounded transition-colors">
                                    <Trash2 size={16} />
                                </button>
                            </td>
                        </tr>
                    ))}
                    {assignments.length === 0 && (
                        <tr>
                            <td colSpan={5} className="text-center py-8 text-slate-500 italic">No assignments created yet.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    </Card>
  );

  return (
    <Layout>
      <div className="pb-20">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
                <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Assignment Management</h1>
                <p className="text-slate-500">Create, track and grade student assignments.</p>
            </div>
            <Button className="shadow-lg shadow-green-500/20 bg-green-600 hover:bg-green-700">
                <Download size={18} /> Export Report
            </Button>
        </div>

        <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    {renderAssignments()}
                </div>
                <div className="space-y-6">
                     <Card title="Class Performance">
                        <div className="flex items-center justify-center h-40 text-slate-400 text-sm bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                            <FileText size={32} className="opacity-20 mb-2" />
                            <span className="block w-full text-center">Performance Chart</span>
                        </div>
                     </Card>
                     <Card title="Pending Tasks">
                        <div className="space-y-3">
                            <div className="p-4 bg-orange-50 text-orange-800 rounded-lg text-sm border border-orange-100">
                                <strong>12 Submissions</strong> pending grading for "Neural Networks"
                            </div>
                            <div className="p-4 bg-blue-50 text-blue-800 rounded-lg text-sm border border-blue-100">
                                <strong>Attendance</strong> not finalized for 5th Sem
                            </div>
                        </div>
                     </Card>
                </div>
            </div>
        </div>

        {/* Create Assignment Modal */}
        <Modal isOpen={isAssignmentModalOpen} onClose={() => setIsAssignmentModalOpen(false)} title="Create Assignment">
             <form onSubmit={handleCreateAssignment} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Title</label>
                    <input className="w-full border p-2 rounded bg-slate-50 dark:bg-slate-800 dark:border-slate-700" required value={newAssignment.title} onChange={e => setNewAssignment({...newAssignment, title: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                     <div>
                        <label className="block text-sm font-medium mb-1">Subject</label>
                        <select className="w-full border p-2 rounded bg-slate-50 dark:bg-slate-800 dark:border-slate-700" value={newAssignment.subject} onChange={e => setNewAssignment({...newAssignment, subject: e.target.value})}>
                            {(user as any)?.subjects?.map((s: string) => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Marks</label>
                        <input type="number" className="w-full border p-2 rounded bg-slate-50 dark:bg-slate-800 dark:border-slate-700" value={newAssignment.totalMarks} onChange={e => setNewAssignment({...newAssignment, totalMarks: parseInt(e.target.value)})} />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Due Date</label>
                    <input type="date" className="w-full border p-2 rounded bg-slate-50 dark:bg-slate-800 dark:border-slate-700" required value={newAssignment.dueDate} onChange={e => setNewAssignment({...newAssignment, dueDate: e.target.value})} />
                </div>
                 <div>
                    <label className="block text-sm font-medium mb-1">Description</label>
                    <textarea className="w-full border p-2 rounded h-24 bg-slate-50 dark:bg-slate-800 dark:border-slate-700" required value={newAssignment.description} onChange={e => setNewAssignment({...newAssignment, description: e.target.value})} />
                </div>
                <div className="flex justify-end gap-3 pt-4">
                    <Button type="button" variant="secondary" onClick={() => setIsAssignmentModalOpen(false)}>Cancel</Button>
                    <Button type="submit">Publish Assignment</Button>
                </div>
            </form>
        </Modal>
      </div>
    </Layout>
  );
};
