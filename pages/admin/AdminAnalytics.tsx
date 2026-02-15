

import React, { useState } from 'react';
import { Layout } from '../../components/Layout';
import { Card, Button, Modal, Badge } from '../../components/UIComponents';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Calendar, Plus, Users, TrendingUp, Bell, CheckCircle, Clock, Search, ArrowRight, User, Briefcase, AlertTriangle } from 'lucide-react';
import { dataService } from '../../services/apiService';
import { Event } from '../../types';
import { useNavigate } from 'react-router-dom';

// Mock Data for Charts
const ATTENDANCE_DATA = [
  { name: 'Mon', student: 88, faculty: 95 },
  { name: 'Tue', student: 85, faculty: 92 },
  { name: 'Wed', student: 90, faculty: 96 },
  { name: 'Thu', student: 82, faculty: 90 },
  { name: 'Fri', student: 86, faculty: 88 },
  { name: 'Sat', student: 75, faculty: 85 },
];

const PERFORMANCE_DATA = [
  { name: 'Sem 1', avg: 78 },
  { name: 'Sem 2', avg: 82 },
  { name: 'Sem 3', avg: 75 },
  { name: 'Sem 4', avg: 80 },
  { name: 'Sem 5', avg: 72 },
  { name: 'Sem 6', avg: 85 },
  { name: 'Sem 7', avg: 88 },
  { name: 'Sem 8', avg: 90 },
];

export const AdminAnalytics = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'ATTENDANCE' | 'PERFORMANCE' | 'EVENTS' | 'PROFILES'>('ATTENDANCE');
  const [events, setEvents] = useState<Event[]>([]);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [newEvent, setNewEvent] = useState<Partial<Event>>({ title: '', date: '', description: '', location: '', targetGroup: 'All' });
  const [searchProfile, setSearchProfile] = useState('');

  React.useEffect(() => {
      dataService.getEvents().then(setEvents);
  }, []);

  const handleCreateEvent = async () => {
      if(!newEvent.title || !newEvent.date) return;
      const payload: Event = {
          id: `ev_${Date.now()}`,
          title: newEvent.title || '',
          date: newEvent.date || '',
          description: newEvent.description || '',
          location: newEvent.location || '',
          organizer: 'Admin',
          type: 'ACADEMIC',
          targetGroup: newEvent.targetGroup
      };
      await dataService.createEvent(payload);
      setEvents([payload, ...events]);
      setIsEventModalOpen(false);
      setNewEvent({ title: '', date: '', description: '', location: '', targetGroup: 'All' });
  };

  const handleProfileSearch = (type: 'STUDENT' | 'TEACHER') => {
      // Mock logic: redirect to first available mock ID for demo
      if (type === 'STUDENT') navigate('/admin/analytics/student/73229');
      else navigate('/admin/analytics/teacher/101');
  };

  const renderAttendance = () => (
      <div className="space-y-6 animate-in fade-in duration-500">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="text-center p-6 border-blue-200 bg-blue-50/50 dark:bg-blue-900/10 dark:border-blue-800">
                  <h3 className="text-sm font-bold text-slate-500 uppercase mb-2">Avg Student Attendance</h3>
                  <p className="text-3xl font-bold text-blue-600">87%</p>
              </Card>
              <Card className="text-center p-6 border-purple-200 bg-purple-50/50 dark:bg-purple-900/10 dark:border-purple-800">
                  <h3 className="text-sm font-bold text-slate-500 uppercase mb-2">Avg Faculty Attendance</h3>
                  <p className="text-3xl font-bold text-purple-600">94%</p>
              </Card>
              <Card className="text-center p-6 border-red-200 bg-red-50/50 dark:bg-red-900/10 dark:border-red-800">
                  <h3 className="text-sm font-bold text-slate-500 uppercase mb-2">Low Attendance Alerts</h3>
                  <p className="text-3xl font-bold text-red-600">24</p>
              </Card>
          </div>

          <Card title="Weekly Attendance Trends">
              <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={ATTENDANCE_DATA}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                          <XAxis dataKey="name" axisLine={false} tickLine={false} />
                          <YAxis axisLine={false} tickLine={false} />
                          <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                          <Legend />
                          <Bar dataKey="student" name="Students" fill="#3b82f6" radius={[4,4,0,0]} barSize={30} />
                          <Bar dataKey="faculty" name="Faculty" fill="#8b5cf6" radius={[4,4,0,0]} barSize={30} />
                      </BarChart>
                  </ResponsiveContainer>
              </div>
          </Card>

          <div className="flex justify-end">
              <Button className="shadow-lg bg-red-600 hover:bg-red-700 text-white" onClick={() => navigate('/admin/warnings')}>
                  <AlertTriangle size={18} className="mr-2" /> Open Warning Center
              </Button>
          </div>
      </div>
  );

  const renderPerformance = () => (
      <div className="space-y-6 animate-in fade-in duration-500">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card title="Semester-wise Performance">
                  <div className="h-72 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={PERFORMANCE_DATA}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                              <XAxis dataKey="name" axisLine={false} tickLine={false} />
                              <YAxis domain={[0, 100]} axisLine={false} tickLine={false} />
                              <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                              <Line type="monotone" dataKey="avg" stroke="#10b981" strokeWidth={3} dot={{r: 4, fill: '#10b981'}} activeDot={{r: 6}} />
                          </LineChart>
                      </ResponsiveContainer>
                  </div>
              </Card>
              <div className="space-y-6">
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                      <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-4">Top Performers</h3>
                      <div className="space-y-3">
                          {[1,2,3].map(i => (
                              <div key={i} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                  <div className="flex items-center gap-3">
                                      <div className="w-8 h-8 rounded-full bg-yellow-100 text-yellow-700 flex items-center justify-center font-bold text-xs">#{i}</div>
                                      <div>
                                          <p className="text-sm font-bold dark:text-slate-200">Student Name</p>
                                          <p className="text-xs text-slate-500">CSE • 5th Sem</p>
                                      </div>
                                  </div>
                                  <span className="font-bold text-emerald-600">9.{9-i} CGPA</span>
                              </div>
                          ))}
                      </div>
                  </div>
                  <Button className="w-full justify-center bg-emerald-600 hover:bg-emerald-700">
                      <Bell size={18} className="mr-2" /> Message Top Performers
                  </Button>
              </div>
          </div>
      </div>
  );

  const renderProfiles = () => (
      <div className="space-y-6 animate-in fade-in duration-500">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 text-center shadow-sm">
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">Individual Performance Profiles</h3>
              <p className="text-slate-500 mb-8 max-w-lg mx-auto">Access detailed performance metrics, timelines, and audit history for specific students or faculty members.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
                  <div onClick={() => handleProfileSearch('STUDENT')} className="p-6 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group bg-slate-50 dark:bg-slate-800/50">
                      <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                          <User size={24} />
                      </div>
                      <h4 className="font-bold text-slate-800 dark:text-slate-100">Student Profile</h4>
                      <p className="text-xs text-slate-500 mt-2">View Scores, Attendance, Rank</p>
                  </div>
                  <div onClick={() => handleProfileSearch('TEACHER')} className="p-6 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-purple-500 hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group bg-slate-50 dark:bg-slate-800/50">
                      <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                          <Briefcase size={24} />
                      </div>
                      <h4 className="font-bold text-slate-800 dark:text-slate-100">Faculty Profile</h4>
                      <p className="text-xs text-slate-500 mt-2">View Pass Rates, Feedback, Metrics</p>
                  </div>
              </div>
          </div>
      </div>
  );

  const renderEvents = () => (
      <div className="space-y-6 animate-in fade-in duration-500">
          <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">Campus Events & Announcements</h3>
              <Button onClick={() => setIsEventModalOpen(true)}>
                  <Plus size={18} /> Create Event
              </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {events.map(ev => (
                  <div key={ev.id} className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                      <div>
                          <div className="flex justify-between items-start mb-2">
                              <Badge color="blue">{ev.type}</Badge>
                              <span className="text-xs font-bold text-slate-400">{new Date(ev.date).toLocaleDateString()}</span>
                          </div>
                          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-1">{ev.title}</h3>
                          <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2">{ev.description}</p>
                      </div>
                      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs text-slate-500">
                          <span className="flex items-center gap-1"><Users size={14}/> {ev.targetGroup || 'All'}</span>
                          <span className="flex items-center gap-1"><Clock size={14}/> {new Date(ev.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      </div>
                  </div>
              ))}
          </div>
      </div>
  );

  return (
    <Layout>
        <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Analytics & Events</h1>
            <p className="text-slate-500">Monitor performance and manage campus communications.</p>
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            <button 
                onClick={() => setActiveTab('ATTENDANCE')}
                className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all whitespace-nowrap ${activeTab === 'ATTENDANCE' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'}`}
            >
                Attendance
            </button>
            <button 
                onClick={() => setActiveTab('PERFORMANCE')}
                className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all whitespace-nowrap ${activeTab === 'PERFORMANCE' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/30' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'}`}
            >
                Performance
            </button>
            <button 
                onClick={() => setActiveTab('PROFILES')}
                className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all whitespace-nowrap ${activeTab === 'PROFILES' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'}`}
            >
                Individual Profiles
            </button>
            <button 
                onClick={() => setActiveTab('EVENTS')}
                className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all whitespace-nowrap ${activeTab === 'EVENTS' ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'}`}
            >
                Events & Announcements
            </button>
        </div>

        {activeTab === 'ATTENDANCE' && renderAttendance()}
        {activeTab === 'PERFORMANCE' && renderPerformance()}
        {activeTab === 'PROFILES' && renderProfiles()}
        {activeTab === 'EVENTS' && renderEvents()}

        <Modal isOpen={isEventModalOpen} onClose={() => setIsEventModalOpen(false)} title="Create New Event">
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Event Title</label>
                    <input className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700" value={newEvent.title} onChange={e => setNewEvent({...newEvent, title: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Date & Time</label>
                        <input type="datetime-local" className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700" value={newEvent.date} onChange={e => setNewEvent({...newEvent, date: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Location</label>
                        <input className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700" value={newEvent.location} onChange={e => setNewEvent({...newEvent, location: e.target.value})} />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Description</label>
                    <textarea className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700 h-24" value={newEvent.description} onChange={e => setNewEvent({...newEvent, description: e.target.value})} />
                </div>
                <div>
                    <label className="block text-sm font-bold mb-1 text-slate-700 dark:text-slate-300">Target Group</label>
                    <select className="w-full border p-2 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700" value={newEvent.targetGroup} onChange={e => setNewEvent({...newEvent, targetGroup: e.target.value})}>
                        <option value="All">All</option>
                        <option value="Students">Students Only</option>
                        <option value="Faculty">Faculty Only</option>
                        <option value="Semester 1">Semester 1</option>
                    </select>
                </div>
                <div className="flex justify-end gap-3 pt-4">
                    <Button variant="secondary" onClick={() => setIsEventModalOpen(false)}>Cancel</Button>
                    <Button onClick={handleCreateEvent}>Publish Event</Button>
                </div>
            </div>
        </Modal>
    </Layout>
  );
};