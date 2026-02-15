

import React, { useState, useEffect } from 'react';
import { Layout } from '../../components/Layout';
import { Card, Button, Badge, Modal, ProgressBar } from '../../components/UIComponents';
import { attendanceService } from '../../services/apiService';
import { useAuthStore } from '../../store/authStore';
import { AttendanceDetectionResult, WarningTemplate, NotificationLog } from '../../types';
import { 
    AlertTriangle, Filter, Search, Send, Download, 
    Calendar, CheckSquare, Mail, MessageSquare, Bell,
    ArrowRight, FileText, X, CheckCircle, Clock
} from 'lucide-react';

export const AdminAttendanceWarnings = () => {
    const { user } = useAuthStore();
    const [activeTab, setActiveTab] = useState<'DETECT' | 'EXPORT' | 'HISTORY'>('DETECT');
    
    // Detection State
    const [threshold, setThreshold] = useState(75);
    const [sectionFilter, setSectionFilter] = useState('');
    const [detectionResults, setDetectionResults] = useState<AttendanceDetectionResult[]>([]);
    const [selectedStudentIds, setSelectedStudentIds] = useState<Set<string>>(new Set());
    const [isScanning, setIsScanning] = useState(false);

    // Warning Modal State
    const [isWarningModalOpen, setIsWarningModalOpen] = useState(false);
    const [templates, setTemplates] = useState<WarningTemplate[]>([]);
    const [selectedTemplate, setSelectedTemplate] = useState<WarningTemplate | null>(null);
    const [messagePreview, setMessagePreview] = useState('');
    const [selectedChannels, setSelectedChannels] = useState<string[]>(['EMAIL']);
    const [isSending, setIsSending] = useState(false);

    // History State
    const [logs, setLogs] = useState<NotificationLog[]>([]);

    // Export State
    const [exportFrom, setExportFrom] = useState('');
    const [exportTo, setExportTo] = useState('');
    const [isExporting, setIsExporting] = useState(false);

    useEffect(() => {
        attendanceService.getTemplates().then(setTemplates);
        attendanceService.getNotificationLogs().then(setLogs);
    }, []);

    // --- Detection Handlers ---
    const runDetection = async () => {
        setIsScanning(true);
        const results = await attendanceService.detectLowAttendance(threshold, sectionFilter || undefined);
        setDetectionResults(results);
        setSelectedStudentIds(new Set()); // Reset selection
        setIsScanning(false);
    };

    const toggleSelection = (id: string) => {
        const newSet = new Set(selectedStudentIds);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        setSelectedStudentIds(newSet);
    };

    const toggleAll = () => {
        if (selectedStudentIds.size === detectionResults.length) {
            setSelectedStudentIds(new Set());
        } else {
            setSelectedStudentIds(new Set(detectionResults.map(r => r.student.id)));
        }
    };

    // --- Warning Handlers ---
    const openWarningModal = () => {
        if (selectedStudentIds.size === 0) return;
        // Default to first template
        if (templates.length > 0) handleTemplateSelect(templates[0]);
        setIsWarningModalOpen(true);
    };

    const handleTemplateSelect = (t: WarningTemplate) => {
        setSelectedTemplate(t);
        // Create preview using the first selected student
        const firstStudentId = Array.from(selectedStudentIds)[0];
        const student = detectionResults.find(r => r.student.id === firstStudentId);
        
        if (student) {
            const preview = t.body
                .replace('{StudentName}', `${student.student.firstName} ${student.student.lastName}`)
                .replace('{AttendancePercent}', student.attendancePercent.toString())
                .replace('{Subject}', 'All Subjects')
                .replace('{Threshold}', threshold.toString());
            setMessagePreview(preview);
        }
    };

    const sendWarnings = async () => {
        if (!selectedTemplate || !user) return;
        setIsSending(true);
        const count = await attendanceService.sendWarning(Array.from(selectedStudentIds), selectedTemplate, selectedChannels, user);
        
        alert(`Successfully sent ${count} warnings.`);
        setIsWarningModalOpen(false);
        setIsSending(false);
        // Refresh logs
        attendanceService.getNotificationLogs().then(setLogs);
    };

    // --- Export Handlers ---
    const handleExport = async () => {
        if (!exportFrom || !exportTo) {
            alert("Please select a date range.");
            return;
        }
        setIsExporting(true);
        const csvData = await attendanceService.exportAttendanceDayWise(exportFrom, exportTo);
        
        // Trigger download
        const blob = new Blob([csvData], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Attendance_Export_${exportFrom}_to_${exportTo}.csv`;
        a.click();
        
        setIsExporting(false);
    };

    // --- Renderers ---

    const renderDetection = () => (
        <div className="space-y-6 animate-in fade-in duration-500">
            <Card className="border-t-4 border-t-red-500">
                <div className="space-y-4">
                    <div className="flex flex-col md:flex-row gap-4 items-end">
                        <div className="flex-1 w-full">
                            <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">Attendance Threshold (%)</label>
                            <div className="flex items-center gap-4">
                                <input 
                                    type="range" min="50" max="100" 
                                    value={threshold} onChange={e => setThreshold(Number(e.target.value))}
                                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                                />
                                <span className="text-xl font-bold text-red-600 w-16 text-center">{threshold}%</span>
                            </div>
                        </div>
                        <div className="w-full md:w-64">
                            <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">Section Filter</label>
                            <select 
                                className="w-full p-2.5 border rounded-lg bg-slate-50 dark:bg-slate-900"
                                value={sectionFilter}
                                onChange={e => setSectionFilter(e.target.value)}
                            >
                                <option value="">All Sections</option>
                                <option value="A">Section A</option>
                                <option value="B">Section B</option>
                                <option value="C">Section C</option>
                            </select>
                        </div>
                        <Button 
                            onClick={runDetection} 
                            disabled={isScanning}
                            className="bg-red-600 hover:bg-red-700 text-white w-full md:w-auto"
                        >
                            {isScanning ? 'Scanning...' : <><Search size={18} className="mr-2"/> Run Detection</>}
                        </Button>
                    </div>
                </div>
            </Card>

            {detectionResults.length > 0 && (
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-red-50 dark:bg-red-900/10">
                        <div className="flex items-center gap-2 text-red-800 dark:text-red-200">
                            <AlertTriangle size={20} />
                            <span className="font-bold">{detectionResults.length} Students Found Below {threshold}%</span>
                        </div>
                        <div className="flex gap-2">
                            <span className="text-sm font-medium text-slate-600 self-center mr-2">
                                {selectedStudentIds.size} Selected
                            </span>
                            <Button 
                                onClick={openWarningModal} 
                                disabled={selectedStudentIds.size === 0}
                                className="bg-slate-800 text-white shadow-lg text-xs"
                            >
                                <Send size={14} className="mr-2" /> Send Warning
                            </Button>
                        </div>
                    </div>
                    <div className="overflow-x-auto max-h-[500px]">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 uppercase text-xs font-semibold sticky top-0 z-10">
                                <tr>
                                    <th className="px-4 py-3 w-10">
                                        <input type="checkbox" onChange={toggleAll} checked={selectedStudentIds.size === detectionResults.length && detectionResults.length > 0} />
                                    </th>
                                    <th className="px-4 py-3">Student Name</th>
                                    <th className="px-4 py-3 text-center">Section</th>
                                    <th className="px-4 py-3 text-center">Attendance %</th>
                                    <th className="px-4 py-3 text-center">Days Present</th>
                                    <th className="px-4 py-3 text-center">Last Absence</th>
                                    <th className="px-4 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {detectionResults.map(r => (
                                    <tr key={r.student.id} className="hover:bg-red-50/30 dark:hover:bg-red-900/10 transition-colors">
                                        <td className="px-4 py-3">
                                            <input 
                                                type="checkbox" 
                                                checked={selectedStudentIds.has(r.student.id)} 
                                                onChange={() => toggleSelection(r.student.id)}
                                            />
                                        </td>
                                        <td className="px-4 py-3 font-medium">
                                            <div className="flex flex-col">
                                                <span className="text-slate-800 dark:text-slate-200">{r.student.firstName} {r.student.lastName}</span>
                                                <span className="text-xs text-slate-500">{r.student.usn}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-center"><Badge color="blue">{r.student.section}</Badge></td>
                                        <td className="px-4 py-3 text-center">
                                            <span className="font-bold text-red-600">{r.attendancePercent}%</span>
                                        </td>
                                        <td className="px-4 py-3 text-center text-slate-600">
                                            {r.daysPresent} / {r.daysTotal}
                                        </td>
                                        <td className="px-4 py-3 text-center text-slate-500 text-xs">
                                            {r.lastAbsence}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <button className="text-blue-600 hover:underline text-xs font-bold">View Profile</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );

    const renderExport = () => (
        <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in duration-500 pt-8">
            <Card title="Day-by-Day Attendance Export">
                <div className="space-y-6">
                    <p className="text-slate-500 text-sm">Download detailed attendance logs for archival or analysis. Supports large datasets.</p>
                    
                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-bold mb-2">From Date</label>
                            <input 
                                type="date" 
                                className="w-full p-3 border rounded-xl bg-slate-50 dark:bg-slate-900"
                                value={exportFrom}
                                onChange={e => setExportFrom(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold mb-2">To Date</label>
                            <input 
                                type="date" 
                                className="w-full p-3 border rounded-xl bg-slate-50 dark:bg-slate-900"
                                value={exportTo}
                                onChange={e => setExportTo(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="flex gap-4 pt-4">
                        <Button onClick={handleExport} disabled={isExporting} className="flex-1 justify-center shadow-lg">
                            {isExporting ? 'Generating...' : <><FileText size={18} className="mr-2" /> Download CSV Report</>}
                        </Button>
                        <Button variant="outline" className="flex-1 justify-center" disabled>
                            <Download size={18} className="mr-2" /> Download Daily PDF (Pro)
                        </Button>
                    </div>
                </div>
            </Card>

            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800 flex gap-3">
                <CheckCircle className="text-blue-600 shrink-0" />
                <div>
                    <h4 className="font-bold text-blue-800 dark:text-blue-300 text-sm">Quick Export</h4>
                    <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                        Download yesterday's full attendance summary with one click.
                    </p>
                    <button className="text-xs font-bold underline mt-2 text-blue-700 hover:text-blue-900">Download Yesterday's Log</button>
                </div>
            </div>
        </div>
    );

    const renderHistory = () => (
        <div className="space-y-4 animate-in fade-in duration-500">
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">Notification Logs</h3>
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 uppercase text-xs font-semibold">
                        <tr>
                            <th className="px-6 py-4">Time</th>
                            <th className="px-6 py-4">Recipient</th>
                            <th className="px-6 py-4">Type</th>
                            <th className="px-6 py-4">Channel</th>
                            <th className="px-6 py-4">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {logs.map(log => (
                            <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                <td className="px-6 py-4 text-slate-500 text-xs">
                                    {new Date(log.sentAt).toLocaleString()}
                                </td>
                                <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-200">
                                    {log.recipientName}
                                </td>
                                <td className="px-6 py-4"><Badge color="purple">{log.type}</Badge></td>
                                <td className="px-6 py-4 text-xs font-mono">{log.channel}</td>
                                <td className="px-6 py-4">
                                    <span className={`flex items-center gap-1 text-xs font-bold ${log.status === 'SENT' ? 'text-green-600' : 'text-red-600'}`}>
                                        {log.status === 'SENT' ? <CheckCircle size={12} /> : <X size={12} />} {log.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                        {logs.length === 0 && (
                            <tr><td colSpan={5} className="p-8 text-center text-slate-500">No notifications sent yet.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );

    return (
        <Layout>
            <div className="space-y-8 pb-12">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Attendance Warning Center</h1>
                    <p className="text-slate-500">Identify low attendance and send automated warnings.</p>
                </div>

                {/* Tabs */}
                <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-1">
                    <button 
                        onClick={() => setActiveTab('DETECT')}
                        className={`px-4 py-2 text-sm font-bold rounded-t-lg transition-colors ${activeTab === 'DETECT' ? 'bg-red-50 text-red-600 border-b-2 border-red-600' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Detection & Warnings
                    </button>
                    <button 
                        onClick={() => setActiveTab('EXPORT')}
                        className={`px-4 py-2 text-sm font-bold rounded-t-lg transition-colors ${activeTab === 'EXPORT' ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Day-by-Day Export
                    </button>
                    <button 
                        onClick={() => setActiveTab('HISTORY')}
                        className={`px-4 py-2 text-sm font-bold rounded-t-lg transition-colors ${activeTab === 'HISTORY' ? 'bg-slate-100 text-slate-800 border-b-2 border-slate-600' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        History Log
                    </button>
                </div>

                {/* Content */}
                {activeTab === 'DETECT' && renderDetection()}
                {activeTab === 'EXPORT' && renderExport()}
                {activeTab === 'HISTORY' && renderHistory()}

                {/* Warning Modal */}
                <Modal isOpen={isWarningModalOpen} onClose={() => setIsWarningModalOpen(false)} title="Send Attendance Warnings">
                    <div className="space-y-6">
                        <div className="bg-yellow-50 text-yellow-800 p-3 rounded-lg text-sm flex items-center gap-2 border border-yellow-100">
                            <AlertTriangle size={16} />
                            Warning {selectedStudentIds.size} students about low attendance.
                        </div>

                        <div>
                            <label className="block text-sm font-bold mb-2">Select Template</label>
                            <select 
                                className="w-full p-2 border rounded-lg bg-slate-50"
                                onChange={e => {
                                    const t = templates.find(temp => temp.id === e.target.value);
                                    if(t) handleTemplateSelect(t);
                                }}
                            >
                                {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-bold mb-2">Message Preview (First Recipient)</label>
                            <div className="p-4 bg-slate-100 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-sm font-mono whitespace-pre-wrap">
                                {messagePreview}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold mb-2">Delivery Channels</label>
                            <div className="flex gap-4">
                                {['EMAIL', 'SMS', 'APP_NOTIFICATION'].map(ch => (
                                    <label key={ch} className="flex items-center gap-2 cursor-pointer">
                                        <input 
                                            type="checkbox" 
                                            checked={selectedChannels.includes(ch)}
                                            onChange={e => {
                                                if(e.target.checked) setSelectedChannels([...selectedChannels, ch]);
                                                else setSelectedChannels(selectedChannels.filter(c => c !== ch));
                                            }}
                                            className="w-4 h-4 text-blue-600"
                                        />
                                        <span className="text-sm font-medium capitalize">{ch.replace('_', ' ').toLowerCase()}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                            <Button variant="secondary" onClick={() => setIsWarningModalOpen(false)}>Cancel</Button>
                            <Button onClick={sendWarnings} disabled={isSending} className="bg-red-600 hover:bg-red-700 text-white shadow-lg">
                                {isSending ? 'Sending...' : 'Confirm & Send'}
                            </Button>
                        </div>
                    </div>
                </Modal>
            </div>
        </Layout>
    );
};