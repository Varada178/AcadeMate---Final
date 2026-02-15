
import React, { useState, useEffect } from 'react';
import { Layout } from '../../components/Layout';
import { Card, Button, Badge, Modal } from '../../components/UIComponents';
import { MarksRecord, MarksHistory } from '../../types';
import { dataService } from '../../services/apiService';
import { useAuthStore } from '../../store/authStore';
import { 
    Save, Upload, FileText, Search, 
    CheckCircle, ChevronDown, History, 
    Lock, FileSpreadsheet, Download, X, RotateCcw,
    ArrowRight, Users, Sliders
} from 'lucide-react';

export const TeacherMarks = () => {
  const { user } = useAuthStore();
  
  // --- Filter State ---
  const [academicYear, setAcademicYear] = useState('2024-2025');
  const [programme, setProgramme] = useState('B.E. CSE');
  const [semester, setSemester] = useState(1);
  const [section, setSection] = useState('A');
  const [subject, setSubject] = useState('21CS51'); // Subject Code
  
  // --- Data State ---
  const [marksData, setMarksData] = useState<MarksRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [entryMode, setEntryMode] = useState<'BULK' | 'SINGLE'>('BULK');

  // --- Configuration State ---
  const [maxMarksConfig, setMaxMarksConfig] = useState({
      cie1: 50,
      cie2: 50,
      labInternal: 25,
      labExternal: 50,
      see: 100
  });
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);

  // --- History/Audit State ---
  const [historyPanelOpen, setHistoryPanelOpen] = useState(false);
  const [selectedHistoryStudent, setSelectedHistoryStudent] = useState<MarksRecord | null>(null);
  const [historyLogs, setHistoryLogs] = useState<MarksHistory[]>([]);

  useEffect(() => {
      fetchMarks();
  }, [semester, subject, section, academicYear]);

  const fetchMarks = async () => {
      setLoading(true);
      try {
          // Fetch merged records (Student Join Marks) based on all filters
          const records = await dataService.getMarksRecords(subject, semester, section, academicYear);
          setMarksData(records);
      } catch (err) {
          console.error(err);
      } finally {
          setLoading(false);
      }
  };

  const filteredRecords = marksData.filter(r => 
      r.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.studentUsn.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // --- Handlers ---

  const handleInputChange = (id: string, field: keyof MarksRecord, value: string, max: number) => {
      const numValue = value === '' ? undefined : parseFloat(value);
      
      setMarksData(prev => prev.map(record => {
          if (record.id === id) {
              return { ...record, [field]: numValue };
          }
          return record;
      }));
  };

  const validateMark = (value: number | undefined, max: number) => {
      if (value === undefined || isNaN(value)) return true; // Empty is valid (not entered)
      return value >= 0 && value <= max;
  };

  const handleSave = async () => {
      if (isSaving) return;
      
      // Validate all before saving
      const hasErrors = marksData.some(r => 
          !validateMark(r.cie1, maxMarksConfig.cie1) ||
          !validateMark(r.cie2, maxMarksConfig.cie2) ||
          !validateMark(r.labInternal, maxMarksConfig.labInternal) ||
          !validateMark(r.labExternal, maxMarksConfig.labExternal) ||
          !validateMark(r.see, maxMarksConfig.see)
      );

      if (hasErrors) {
          alert('Please fix validation errors (marks exceeding configured limits) before saving.');
          return;
      }

      if (!confirm(`Confirm save for ${marksData.length} records? This will upsert marks for the selected class.`)) return;

      setIsSaving(true);
      try {
          await dataService.saveMarksRecords(marksData, `${user?.firstName} ${user?.lastName}`);
          // Re-fetch to get updated status/timestamps
          await fetchMarks();
          alert('Marks saved successfully.');
      } catch (err) {
          alert('Failed to save marks.');
      } finally {
          setIsSaving(false);
      }
  };

  const viewHistory = async (record: MarksRecord) => {
      setSelectedHistoryStudent(record);
      setHistoryPanelOpen(true);
      const logs = await dataService.getMarksHistory(record.studentId, record.subjectCode);
      setHistoryLogs(logs);
  };

  // --- Bulk CSV Operations (Mock) ---
  const handleExportCSV = () => {
      const headers = ['USN', 'Name', 'Subject', 'Sem', 'CIE1', 'CIE2', 'Lab Int', 'Lab Ext', 'SEE'];
      const rows = filteredRecords.map(r => [
          r.studentUsn, r.studentName, r.subjectCode, r.semester,
          r.cie1 ?? '', r.cie2 ?? '', r.labInternal ?? '', r.labExternal ?? '', r.see ?? ''
      ]);
      
      const csvContent = "data:text/csv;charset=utf-8," 
          + headers.join(",") + "\n" 
          + rows.map(e => e.join(",")).join("\n");
          
      const link = document.createElement("a");
      link.setAttribute("href", encodeURI(csvContent));
      link.setAttribute("download", `marks_${subject}_${section}_${new Date().toISOString()}.csv`);
      document.body.appendChild(link);
      link.click();
  };

  const handleImportCSV = () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.csv';
      input.onchange = (e: any) => {
          // Mock import logic
          alert('CSV Import Feature: In a real backend, this would parse the CSV and update the table state.');
      };
      input.click();
  };

  // --- UI Components ---

  const InputCell = ({ record, field, max }: { record: MarksRecord, field: keyof MarksRecord, max: number }) => {
      const val = record[field] as number | undefined;
      const isValid = validateMark(val, max);
      
      if (entryMode === 'SINGLE' && !record.studentUsn.toLowerCase().includes(searchQuery.toLowerCase()) && searchQuery !== '') {
          return null; 
      }

      return (
          <div className="relative group flex justify-center">
              <input 
                  type="number"
                  value={val ?? ''}
                  onChange={(e) => handleInputChange(record.id, field, e.target.value, max)}
                  className={`w-20 text-center font-medium text-sm rounded-lg py-1.5 border-2 outline-none transition-all 
                      ${!isValid 
                          ? 'border-red-400 bg-red-50 text-red-600 focus:ring-red-200' 
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
                      }
                      ${record.status === 'LOCKED' ? 'opacity-50 cursor-not-allowed bg-slate-100' : ''}
                  `}
                  placeholder="-"
                  min={0}
                  max={max}
                  disabled={record.status === 'LOCKED'}
              />
              {!isValid && (
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 bg-red-600 text-white text-[10px] rounded shadow-lg whitespace-nowrap z-20 hidden group-hover:block">
                      Max: {max}
                  </div>
              )}
          </div>
      );
  };

  return (
    <Layout>
        <div className="flex flex-col gap-6 min-h-screen pb-20 relative">
            
            {/* Top Controls Header */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">Marks Entry</h1>
                        <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Manage semester-wise assessments and results.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button variant="secondary" onClick={() => setIsConfigModalOpen(true)} className="text-slate-600 dark:text-slate-300">
                            <Sliders size={16} /> Configure Limits
                        </Button>
                        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
                            <button 
                                onClick={() => setEntryMode('BULK')}
                                className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${entryMode === 'BULK' ? 'bg-white dark:bg-slate-700 text-blue-600 shadow-sm' : 'text-slate-500'}`}
                            >
                                Bulk Entry
                            </button>
                            <button 
                                onClick={() => setEntryMode('SINGLE')}
                                className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${entryMode === 'SINGLE' ? 'bg-white dark:bg-slate-700 text-blue-600 shadow-sm' : 'text-slate-500'}`}
                            >
                                Single Student
                            </button>
                        </div>
                        <Button 
                            onClick={handleSave}
                            disabled={isSaving}
                            className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20"
                        >
                            {isSaving ? 'Saving...' : <><Save size={18} /> Save All</>}
                        </Button>
                    </div>
                </div>

                {/* Filter Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="relative">
                        <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 block">Academic Year</label>
                        <select 
                            value={academicYear} onChange={e => setAcademicYear(e.target.value)}
                            className="w-full pl-3 pr-8 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer"
                        >
                            <option>2023-2024</option>
                            <option>2024-2025</option>
                        </select>
                        <ChevronDown className="absolute right-3 bottom-3 text-slate-400 pointer-events-none" size={16} />
                    </div>
                    
                    <div className="relative">
                        <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 block">Programme</label>
                        <select 
                            value={programme} onChange={e => setProgramme(e.target.value)}
                            className="w-full pl-3 pr-8 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer"
                        >
                            <option>B.E. CSE</option>
                            <option>B.E. ISE</option>
                            <option>B.E. ECE</option>
                        </select>
                        <ChevronDown className="absolute right-3 bottom-3 text-slate-400 pointer-events-none" size={16} />
                    </div>

                    <div className="relative">
                        <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 block">Semester</label>
                        <select 
                            value={semester} onChange={e => setSemester(Number(e.target.value))}
                            className="w-full pl-3 pr-8 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer"
                        >
                            {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                        <ChevronDown className="absolute right-3 bottom-3 text-slate-400 pointer-events-none" size={16} />
                    </div>

                    <div className="relative">
                        <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 block">Section</label>
                        <select 
                            value={section} onChange={e => setSection(e.target.value)}
                            className="w-full pl-3 pr-8 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer"
                        >
                            <option value="A">Section A</option>
                            <option value="B">Section B</option>
                            <option value="C">Section C</option>
                        </select>
                        <ChevronDown className="absolute right-3 bottom-3 text-slate-400 pointer-events-none" size={16} />
                    </div>

                    <div className="relative">
                        <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 block">Subject</label>
                        <select 
                            value={subject} onChange={e => setSubject(e.target.value)}
                            className="w-full pl-10 pr-8 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer"
                        >
                            <option value="408">21CS51 - AI (408)</option>
                            <option value="21CS52">21CS52 - OS</option>
                            <option value="21CS53">21CS53 - DBMS</option>
                        </select>
                        <FileText className="absolute left-3 bottom-3 text-slate-400 pointer-events-none" size={16} />
                        <ChevronDown className="absolute right-3 bottom-3 text-slate-400 pointer-events-none" size={16} />
                    </div>
                </div>

                <div className="flex flex-col md:flex-row justify-between items-end gap-4 border-t border-slate-100 dark:border-slate-800 pt-4">
                     <div className="relative w-full md:w-80">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input 
                            type="text"
                            placeholder="Search by Name or USN to filter..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                        />
                     </div>
                     <div className="flex gap-3">
                         <Button variant="secondary" onClick={handleImportCSV} className="text-xs h-9">
                             <Upload size={14} /> Import CSV
                         </Button>
                         <Button variant="secondary" onClick={handleExportCSV} className="text-xs h-9">
                             <Download size={14} /> Export CSV
                         </Button>
                     </div>
                </div>
            </div>

            {/* Data Table Card */}
            <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none ring-1 ring-slate-100 dark:ring-slate-800 overflow-visible min-h-[500px]">
                {loading ? (
                    <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-3"></div>
                        Loading records...
                    </div>
                ) : (
                    <div className="overflow-x-auto rounded-2xl">
                        <table className="w-full text-left text-sm border-collapse">
                            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200 dark:border-slate-800">
                                <tr>
                                    <th className="px-4 py-3 w-12 text-center">#</th>
                                    <th className="px-4 py-3 w-32">USN</th>
                                    <th className="px-4 py-3 min-w-[150px]">Student Name</th>
                                    <th className="px-2 py-3 text-center">CIE 1<br/><span className="text-[9px] opacity-70">Max {maxMarksConfig.cie1}</span></th>
                                    <th className="px-2 py-3 text-center">CIE 2<br/><span className="text-[9px] opacity-70">Max {maxMarksConfig.cie2}</span></th>
                                    <th className="px-2 py-3 text-center">Lab Int<br/><span className="text-[9px] opacity-70">Max {maxMarksConfig.labInternal}</span></th>
                                    <th className="px-2 py-3 text-center">Lab Ext<br/><span className="text-[9px] opacity-70">Max {maxMarksConfig.labExternal}</span></th>
                                    <th className="px-2 py-3 text-center">SEE<br/><span className="text-[9px] opacity-70">Max {maxMarksConfig.see}</span></th>
                                    <th className="px-4 py-3 text-center">Status</th>
                                    <th className="px-4 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                                {filteredRecords.length > 0 ? (
                                    filteredRecords.map((record, idx) => (
                                        <tr key={record.id} className="hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition-colors group">
                                            <td className="px-4 py-3 text-center text-slate-400 font-mono text-xs">{idx + 1}</td>
                                            <td className="px-4 py-3 font-mono font-medium text-slate-600 dark:text-slate-300">{record.studentUsn}</td>
                                            <td className="px-4 py-3 font-bold text-slate-800 dark:text-slate-200">{record.studentName}</td>
                                            
                                            <td className="px-2 py-3 text-center"><InputCell record={record} field="cie1" max={maxMarksConfig.cie1} /></td>
                                            <td className="px-2 py-3 text-center"><InputCell record={record} field="cie2" max={maxMarksConfig.cie2} /></td>
                                            <td className="px-2 py-3 text-center"><InputCell record={record} field="labInternal" max={maxMarksConfig.labInternal} /></td>
                                            <td className="px-2 py-3 text-center"><InputCell record={record} field="labExternal" max={maxMarksConfig.labExternal} /></td>
                                            <td className="px-2 py-3 text-center"><InputCell record={record} field="see" max={maxMarksConfig.see} /></td>
                                            
                                            <td className="px-4 py-3 text-center">
                                                {record.status === 'SAVED' && <Badge color="green">Saved</Badge>}
                                                {record.status === 'PENDING' && <Badge color="yellow">Pending</Badge>}
                                                {record.status === 'LOCKED' && <Badge color="red">Locked</Badge>}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="flex justify-end gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                                                    <button 
                                                        onClick={() => viewHistory(record)}
                                                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors" 
                                                        title="History"
                                                    >
                                                        <History size={16} />
                                                    </button>
                                                    {record.status === 'LOCKED' ? (
                                                        <button className="p-1.5 text-slate-400 cursor-not-allowed" title="Locked by Admin">
                                                            <Lock size={16} />
                                                        </button>
                                                    ) : (
                                                        <button className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded transition-colors" title="Save Row">
                                                            <CheckCircle size={16} />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={10} className="py-12 text-center text-slate-400 italic">
                                            {searchQuery ? 'No matching records found.' : 'No students found for the selected filters.'}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            {/* Configuration Modal */}
            <Modal isOpen={isConfigModalOpen} onClose={() => setIsConfigModalOpen(false)} title="Assessment Configuration">
                <div className="space-y-5">
                    <p className="text-sm text-slate-500">Set the maximum marks allowed for each assessment type. Validation will be applied automatically.</p>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">CIE 1 Max Marks</label>
                            <input 
                                type="number" 
                                className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800"
                                value={maxMarksConfig.cie1}
                                onChange={e => setMaxMarksConfig({...maxMarksConfig, cie1: Number(e.target.value)})}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">CIE 2 Max Marks</label>
                            <input 
                                type="number" 
                                className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800"
                                value={maxMarksConfig.cie2}
                                onChange={e => setMaxMarksConfig({...maxMarksConfig, cie2: Number(e.target.value)})}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Lab Internal Max</label>
                            <input 
                                type="number" 
                                className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800"
                                value={maxMarksConfig.labInternal}
                                onChange={e => setMaxMarksConfig({...maxMarksConfig, labInternal: Number(e.target.value)})}
                            />
                        </div>
                         <div>
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Lab External Max</label>
                            <input 
                                type="number" 
                                className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800"
                                value={maxMarksConfig.labExternal}
                                onChange={e => setMaxMarksConfig({...maxMarksConfig, labExternal: Number(e.target.value)})}
                            />
                        </div>
                        <div className="col-span-2">
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">SEE Max Marks</label>
                            <input 
                                type="number" 
                                className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800"
                                value={maxMarksConfig.see}
                                onChange={e => setMaxMarksConfig({...maxMarksConfig, see: Number(e.target.value)})}
                            />
                        </div>
                    </div>
                    <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
                         <Button onClick={() => setIsConfigModalOpen(false)}>Apply Configuration</Button>
                    </div>
                </div>
            </Modal>

            {/* History Side Panel (Drawer) */}
            {historyPanelOpen && selectedHistoryStudent && (
                <div className="fixed inset-0 z-50 flex justify-end">
                    <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm" onClick={() => setHistoryPanelOpen(false)}></div>
                    <div className="relative w-full max-w-md bg-white dark:bg-slate-900 h-full shadow-2xl border-l border-slate-200 dark:border-slate-800 animate-in slide-in-from-right duration-300 flex flex-col">
                        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                            <div>
                                <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">Audit History</h3>
                                <p className="text-xs text-slate-500">{selectedHistoryStudent.studentName} ({selectedHistoryStudent.studentUsn})</p>
                            </div>
                            <button onClick={() => setHistoryPanelOpen(false)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full"><X size={20} /></button>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto p-5 space-y-6">
                            {historyLogs.length === 0 ? (
                                <div className="text-center text-slate-400 py-10">No changes recorded yet.</div>
                            ) : (
                                <div className="relative border-l-2 border-slate-200 dark:border-slate-800 ml-3 space-y-8">
                                    {historyLogs.map((log, i) => (
                                        <div key={log.id} className="relative pl-6">
                                            <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-blue-500 border-4 border-white dark:border-slate-900"></div>
                                            <div className="flex justify-between items-start mb-1">
                                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                                                    {new Date(log.timestamp).toLocaleString()}
                                                </span>
                                            </div>
                                            <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border border-slate-100 dark:border-slate-800 text-sm">
                                                <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
                                                    Changed <span className="text-blue-600">{log.field}</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                                                    <span className="line-through opacity-60">{log.oldValue || 'Empty'}</span>
                                                    <ArrowRight size={14} />
                                                    <span className="font-bold text-emerald-600">{log.newValue}</span>
                                                </div>
                                                <div className="mt-2 text-xs text-slate-400 flex items-center gap-1">
                                                    <Users size={12} /> {log.updatedBy}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                             <Button variant="secondary" className="w-full justify-center text-xs" disabled>
                                 <RotateCcw size={14} /> Revert Last Change (Admin Only)
                             </Button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    </Layout>
  );
};
