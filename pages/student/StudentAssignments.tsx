
import React, { useEffect, useState } from 'react';
import { Layout } from '../../components/Layout';
import { Card, Badge, Button, Modal, ProgressBar } from '../../components/UIComponents';
import { Assignment, Submission } from '../../types';
import { dataService } from '../../services/apiService';
import { useAuthStore } from '../../store/authStore';
import { FileText, UploadCloud, CheckCircle, AlertCircle, X, Calendar, Clock, Download, Eye, File } from 'lucide-react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

// Moved FileChip outside to avoid recreation on render and fix type inference for 'key' prop
const FileChip: React.FC<{ file: any }> = ({ file }) => (
  <div 
      className="inline-flex items-center gap-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
      onClick={() => {
          // Demo download
          const link = document.createElement('a');
          link.href = file.url;
          link.download = file.name;
          link.click();
      }}
  >
      {file.type?.includes('pdf') ? <FileText size={14} className="text-red-500"/> : <File size={14} className="text-blue-500"/>}
      <span className="font-medium text-slate-700 dark:text-slate-300 truncate max-w-[150px]">{file.name}</span>
      <span className="text-slate-400">({(file.size / 1024 / 1024).toFixed(1)} MB)</span>
      <Download size={12} className="text-slate-400 ml-1" />
  </div>
);

export const StudentAssignments = () => {
  const { user } = useAuthStore();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [filteredAssignments, setFilteredAssignments] = useState<Assignment[]>([]);
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'PENDING' | 'SUBMITTED' | 'OVERDUE'>('ALL');
  
  // Modal States
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  
  // Form States
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);
  const [comment, setComment] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  // Stats
  const stats = {
    total: assignments.length,
    pending: assignments.filter(a => a.status === 'PENDING').length,
    submitted: assignments.filter(a => a.status === 'SUBMITTED').length,
    overdue: assignments.filter(a => a.status === 'OVERDUE').length
  };

  useEffect(() => {
    loadAssignments();
  }, [user]);

  useEffect(() => {
    filterData();
  }, [assignments, filterStatus]);

  const loadAssignments = async () => {
    if (user) {
      const data = await dataService.getAssignments(user.id);
      setAssignments(data);
    }
  };

  const filterData = () => {
    if (filterStatus === 'ALL') {
      setFilteredAssignments(assignments);
    } else {
      setFilteredAssignments(assignments.filter(a => a.status === filterStatus));
    }
  };

  // --- Handlers ---

  const handleOpenSubmit = (a: Assignment) => {
    setSelectedAssignment(a);
    setUploadFiles([]);
    setComment('');
    setUploadProgress(0);
    setIsSubmitModalOpen(true);
  };

  const handleOpenDetails = (a: Assignment) => {
    setSelectedAssignment(a);
    setIsDetailsModalOpen(true);
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files) {
      const filesArray = Array.from(e.dataTransfer.files).filter((f: any) => f.size <= 25000000); // 25MB Limit - Fixed typing
      setUploadFiles(prev => [...prev, ...filesArray]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files).filter((f: any) => f.size <= 25000000); // Fixed typing
      setUploadFiles(prev => [...prev, ...filesArray]);
    }
  };

  const removeFile = (index: number) => {
    setUploadFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!selectedAssignment || !user || uploadFiles.length === 0) return;

    setIsUploading(true);
    // Simulate network progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 95) {
          clearInterval(interval);
          return 95;
        }
        return prev + 10;
      });
    }, 200);

    await dataService.submitAssignment(selectedAssignment.id, uploadFiles[0], user.id, comment);

    setUploadProgress(100);
    clearInterval(interval);

    setTimeout(() => {
      setIsUploading(false);
      setIsSubmitModalOpen(false);
      loadAssignments(); // Refresh list
    }, 600);
  };

  // --- Render Helpers ---

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'SUBMITTED': return 'border-l-green-500';
      case 'OVERDUE': return 'border-l-red-500';
      default: return 'border-l-blue-500';
    }
  };

  const getStatusBadge = (status?: string) => {
      switch (status) {
          case 'SUBMITTED': return <Badge color="green">Submitted</Badge>;
          case 'OVERDUE': return <Badge color="red">Overdue</Badge>;
          default: return <Badge color="yellow">Pending</Badge>;
      }
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto pb-12 assignments-section">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-end gap-4 mb-8">
            <div>
                <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-200">Assignments</h1>
                <p className="text-slate-500 dark:text-slate-400 mt-1">View and submit your assignments</p>
            </div>

            {/* Stats & Filter */}
            <div className="flex flex-wrap items-center gap-4">
                <div className="flex gap-2 text-xs font-bold">
                    <div className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-600 dark:text-slate-400">Total: {stats.total}</div>
                    <div className="px-3 py-1.5 bg-green-100 dark:bg-green-900/20 rounded-lg text-green-700 dark:text-green-400">Done: {stats.submitted}</div>
                    <div className="px-3 py-1.5 bg-red-100 dark:bg-red-900/20 rounded-lg text-red-700 dark:text-red-400">Overdue: {stats.overdue}</div>
                </div>
                <select 
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value as any)}
                    className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer shadow-sm"
                >
                    <option value="ALL">All Assignments</option>
                    <option value="PENDING">Pending</option>
                    <option value="SUBMITTED">Submitted</option>
                    <option value="OVERDUE">Overdue</option>
                </select>
            </div>
        </div>

        {/* Assignment List */}
        <div className="space-y-5">
            {filteredAssignments.map(a => (
                <Card key={a.id} className={`transition-all border-l-4 ${getStatusColor(a.status)} hover:shadow-md`}>
                    <div className="flex flex-col md:flex-row gap-6">
                        <div className="flex-1 space-y-3">
                            {/* Top Row */}
                            <div className="flex items-start justify-between">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">{a.title}</h3>
                                        {getStatusBadge(a.status)}
                                    </div>
                                    <a href="#" className="text-sm text-blue-600 dark:text-blue-400 hover:underline font-medium">
                                        {a.course?.code} - {a.course?.name}
                                    </a>
                                </div>
                            </div>

                            {/* Description Excerpt */}
                            <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">{a.description}</p>

                            {/* Meta Row */}
                            <div className="flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400 items-center">
                                <div className="flex items-center gap-1.5">
                                    <Calendar size={14} />
                                    <span className={a.status === 'OVERDUE' ? 'text-red-600 font-bold' : ''}>
                                        {dayjs(a.dueDate).format('MMM D, YYYY h:mm A')}
                                    </span>
                                </div>
                                {a.status === 'OVERDUE' && (
                                    <span className="text-red-600 font-bold flex items-center gap-1">
                                        <AlertCircle size={14} /> {dayjs().diff(dayjs(a.dueDate), 'day')} days overdue
                                    </span>
                                )}
                                <div className="flex items-center gap-1.5">
                                    <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded font-semibold text-slate-700 dark:text-slate-300">
                                        Max Marks: {a.max_marks || a.totalMarks}
                                    </span>
                                </div>
                            </div>

                            {/* Files Row */}
                            {a.files && a.files.length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {a.files.map(f => <FileChip key={f.id} file={f} />)}
                                </div>
                            )}
                        </div>

                        {/* Action Column */}
                        <div className="flex flex-col justify-between items-end gap-4 min-w-[180px]">
                            {/* Progress Bar */}
                            <div className="w-full text-right">
                                <div className="flex justify-end text-[10px] text-slate-500 mb-1 gap-2">
                                    <span>Submissions: {a.submissions_count || 0}/{a.total_students || 45}</span>
                                    <span className="text-green-600">Graded: {a.graded_count || 0}</span>
                                </div>
                                <ProgressBar value={a.submissions_count || 0} max={a.total_students || 45} height="h-1.5" />
                            </div>

                            <div className="flex gap-2 w-full md:w-auto">
                                <Button 
                                    variant="outline" 
                                    className="flex-1 md:flex-none text-xs h-9"
                                    onClick={() => handleOpenDetails(a)}
                                >
                                    View Details
                                </Button>
                                {a.status !== 'SUBMITTED' ? (
                                    <Button 
                                        className="flex-1 md:flex-none text-xs h-9 bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20 shadow-lg"
                                        onClick={() => handleOpenSubmit(a)}
                                    >
                                        Submit Assignment
                                    </Button>
                                ) : (
                                    <Button variant="secondary" className="flex-1 md:flex-none text-xs h-9 cursor-default opacity-70" disabled>
                                        Submitted
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>
                </Card>
            ))}
            
            {filteredAssignments.length === 0 && (
                <div className="text-center py-12 bg-slate-50 dark:bg-slate-900 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
                    <FileText className="mx-auto text-slate-300 mb-3" size={48} />
                    <p className="text-slate-500 font-medium">No assignments found for this filter.</p>
                </div>
            )}
        </div>

        {/* Submit Assignment Modal */}
        <Modal isOpen={isSubmitModalOpen} onClose={() => setIsSubmitModalOpen(false)} title="Submit Assignment">
            <div className="space-y-5">
                <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded border border-slate-100 dark:border-slate-800">
                    <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">{selectedAssignment?.title}</h4>
                    <p className="text-xs text-slate-500 mt-1">Due: {dayjs(selectedAssignment?.dueDate).format('MMM D, YYYY')}</p>
                </div>

                {/* Upload Area */}
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Upload Files</label>
                    <div 
                        className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-6 text-center hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                        onDragOver={e => e.preventDefault()}
                        onDrop={handleFileDrop}
                        onClick={() => document.getElementById('modal-file-input')?.click()}
                    >
                        <UploadCloud className="mx-auto text-slate-400 mb-2" size={32} />
                        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Drag & drop files here or click to browse</p>
                        <p className="text-xs text-slate-400 mt-1">PDF, DOCX, ZIP, PNG, JPG (Max 25MB)</p>
                        <input 
                            type="file" 
                            id="modal-file-input" 
                            className="hidden" 
                            onChange={handleFileSelect} 
                            multiple 
                            accept=".pdf,.doc,.docx,.zip,.png,.jpg" 
                        />
                    </div>

                    {/* File List */}
                    {uploadFiles.length > 0 && (
                        <div className="space-y-2 mt-2">
                            {uploadFiles.map((f, i) => (
                                <div key={i} className="flex justify-between items-center p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg">
                                    <div className="flex items-center gap-2 overflow-hidden">
                                        <FileText size={16} className="text-blue-500 shrink-0"/>
                                        <span className="text-sm truncate text-slate-700 dark:text-slate-300">{f.name}</span>
                                        <span className="text-xs text-slate-400">({(f.size/1024/1024).toFixed(2)}MB)</span>
                                    </div>
                                    <button onClick={() => removeFile(i)} className="text-slate-400 hover:text-red-500"><X size={16}/></button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Comment */}
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Comments (Optional)</label>
                    <textarea 
                        className="w-full p-3 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                        rows={3}
                        placeholder="Add any notes for the teacher..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        maxLength={1000}
                    />
                    <div className="text-right text-xs text-slate-400">{comment.length}/1000</div>
                </div>

                {isUploading && (
                    <div className="space-y-1">
                         <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                             <span>Uploading...</span>
                             <span>{uploadProgress}%</span>
                         </div>
                         <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                             <div className="h-full bg-blue-600 transition-all duration-300" style={{width: `${uploadProgress}%`}}></div>
                         </div>
                    </div>
                )}

                <div className="flex justify-end gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <Button variant="secondary" onClick={() => setIsSubmitModalOpen(false)} disabled={isUploading}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={uploadFiles.length === 0 || isUploading}>
                        {isUploading ? 'Submitting...' : 'Submit Assignment'}
                    </Button>
                </div>
            </div>
        </Modal>

        {/* View Details Modal */}
        <Modal isOpen={isDetailsModalOpen} onClose={() => setIsDetailsModalOpen(false)} title="Assignment Details">
             {selectedAssignment && (
                 <div className="space-y-6">
                     <div>
                         <div className="flex justify-between items-start">
                            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">{selectedAssignment.title}</h3>
                            {getStatusBadge(selectedAssignment.status)}
                         </div>
                         <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">{selectedAssignment.course?.name} ({selectedAssignment.course?.code})</p>
                     </div>
                     
                     <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800">
                         <div>
                             <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Due Date</p>
                             <p className="font-medium text-slate-800 dark:text-slate-200">{dayjs(selectedAssignment.dueDate).format('MMMM D, YYYY h:mm A')}</p>
                         </div>
                         <div>
                             <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Max Marks</p>
                             <p className="font-medium text-slate-800 dark:text-slate-200">{selectedAssignment.max_marks || selectedAssignment.totalMarks}</p>
                         </div>
                         <div>
                             <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Faculty</p>
                             <p className="font-medium text-slate-800 dark:text-slate-200">{selectedAssignment.teacherName}</p>
                         </div>
                     </div>

                     <div>
                         <h4 className="font-bold text-sm text-slate-700 dark:text-slate-300 mb-2">Description</h4>
                         <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{selectedAssignment.description}</p>
                     </div>

                     <div>
                         <h4 className="font-bold text-sm text-slate-700 dark:text-slate-300 mb-2">Attachments</h4>
                         {selectedAssignment.files?.length > 0 ? (
                             <div className="space-y-2">
                                 {selectedAssignment.files.map(f => (
                                     <div key={f.id} className="flex items-center justify-between p-3 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors">
                                         <div className="flex items-center gap-3">
                                             <div className="bg-slate-100 dark:bg-slate-800 p-2 rounded text-slate-500">
                                                 {f.type?.includes('pdf') ? <FileText size={20}/> : <File size={20}/>}
                                             </div>
                                             <div>
                                                 <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{f.name}</p>
                                                 <p className="text-xs text-slate-500">{(f.size/1024/1024).toFixed(1)} MB</p>
                                             </div>
                                         </div>
                                         <div className="flex gap-2">
                                            <Button variant="secondary" className="text-xs h-8 px-2" onClick={() => window.open(f.url, '_blank')}>Preview</Button>
                                         </div>
                                     </div>
                                 ))}
                             </div>
                         ) : (
                             <p className="text-sm text-slate-500 italic">No attachments provided.</p>
                         )}
                     </div>

                     <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                         <Button variant="outline" onClick={() => setIsDetailsModalOpen(false)}>Close</Button>
                     </div>
                 </div>
             )}
        </Modal>

      </div>
    </Layout>
  );
};
