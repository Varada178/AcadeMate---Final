
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Layout } from '../../components/Layout';
import { Button, Badge } from '../../components/UIComponents';
import { 
    Calendar, MapPin, Users, Search, ChevronDown, 
    Clock, Download, Bell, CheckCircle, 
    FileText, ArrowRight, Star, Filter, X
} from 'lucide-react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const MOCK_EVENTS_DATA = [
  {
    id: "ev1",
    title: "Database Systems Workshop",
    type: "WORKSHOP",
    start: dayjs().add(2, 'day').set('hour', 10).toISOString(),
    end: dayjs().add(2, 'day').set('hour', 16).toISOString(),
    location: "Seminar Hall A",
    status: "UPCOMING",
    description: "A deep dive into advanced normalization techniques and NoSQL paradigms. Open for 5th and 7th sem students. Guest lecture by Dr. Alan Stone from TechUniversity.",
    attendeesCount: 45,
    attachments: [{ name: "Brochure.pdf", url: "#" }, { name: "Schedule.png", url: "#" }]
  },
  {
    id: "ev2",
    title: "Annual Tech Symposium",
    type: "SEMINAR",
    start: dayjs().subtract(2, 'hour').toISOString(),
    end: dayjs().add(4, 'hour').toISOString(),
    location: "Main Auditorium",
    status: "ONGOING",
    description: "Keynote speeches from industry leaders in AI and Cloud Computing. Live demos and networking sessions.",
    attendeesCount: 120,
    attachments: [{ name: "Speaker_List.pdf", url: "#" }]
  },
  {
    id: "ev3",
    title: "Hackathon 2023 - Retrospective",
    type: "COMPETITION",
    start: dayjs().subtract(10, 'day').toISOString(),
    end: dayjs().subtract(9, 'day').toISOString(),
    location: "Lab Block B",
    status: "PAST",
    description: "Reviewing the winning projects from last week's 24-hour coding hackathon.",
    attendeesCount: 85,
    attachments: []
  },
  {
    id: "ev4",
    title: "Career Guidance Session",
    type: "WEBINAR",
    start: dayjs().add(5, 'day').set('hour', 14).toISOString(),
    end: dayjs().add(5, 'day').set('hour', 15).set('minute', 30).toISOString(),
    location: "Online (Zoom)",
    status: "UPCOMING",
    description: "Expert talk on placement preparation, resume building, and interview etiquette.",
    attendeesCount: 200,
    attachments: [{ name: "Zoom_Link.txt", url: "#" }]
  },
  {
    id: "ev5",
    title: "Cultural Fest - Auditions",
    type: "CULTURAL",
    start: dayjs().add(1, 'day').set('hour', 16).toISOString(),
    end: dayjs().add(1, 'day').set('hour', 19).toISOString(),
    location: "Open Air Theatre",
    status: "UPCOMING",
    description: "Auditions for dance, music, and theatre events for the upcoming college fest.",
    attendeesCount: 60,
    attachments: []
  }
];

// Internal Accessible Modal Component
const AccessibleEventModal = ({ isOpen, onClose, event }: { isOpen: boolean; onClose: () => void; event: typeof MOCK_EVENTS_DATA[0] | null }) => {
    const modalRef = useRef<HTMLDivElement>(null);
    const previousFocusRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        if (isOpen && event) {
            // Store currently focused element to restore later
            previousFocusRef.current = document.activeElement as HTMLElement;

            // Focus the modal container or the first focusable element
            const focusableSelector = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
            const focusableElements = modalRef.current?.querySelectorAll(focusableSelector);
            
            if (focusableElements && focusableElements.length > 0) {
                (focusableElements[0] as HTMLElement).focus();
            } else {
                modalRef.current?.focus();
            }

            const handleKeyDown = (e: KeyboardEvent) => {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    onClose();
                }

                if (e.key === 'Tab') {
                    if (!modalRef.current) return;
                    const focusable = modalRef.current.querySelectorAll<HTMLElement>(focusableSelector);
                    const first = focusable[0];
                    const last = focusable[focusable.length - 1];

                    if (e.shiftKey) {
                        if (document.activeElement === first) {
                            e.preventDefault();
                            last.focus();
                        }
                    } else {
                        if (document.activeElement === last) {
                            e.preventDefault();
                            first.focus();
                        }
                    }
                }
            };

            document.addEventListener('keydown', handleKeyDown);
            return () => document.removeEventListener('keydown', handleKeyDown);
        } else {
            // Restore focus on close
            if (previousFocusRef.current) {
                previousFocusRef.current.focus();
            }
        }
    }, [isOpen, onClose, event]);

    if (!isOpen || !event) return null;

    const getStatusBadge = (status: string) => {
        switch(status) {
            case 'UPCOMING': return <Badge color="blue">Upcoming</Badge>;
            case 'ONGOING': return <Badge color="green">Ongoing</Badge>;
            case 'PAST': return <Badge color="slate">Past</Badge>;
            default: return null;
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div 
                ref={modalRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-title"
                className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]"
            >
                {/* Modal Header */}
                <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-900 sticky top-0 z-10">
                    <h3 id="modal-title" className="font-bold text-lg text-slate-800 dark:text-slate-100">Event Details</h3>
                    <button 
                        onClick={onClose} 
                        className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                        aria-label="Close modal"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Scrollable Content */}
                <div className="overflow-y-auto p-6 space-y-6 custom-scrollbar">
                    <div className="bg-gradient-to-r from-slate-50 to-white dark:from-slate-800 dark:to-slate-900 p-6 rounded-xl border border-slate-100 dark:border-slate-700">
                        <div className="flex gap-3 mb-3">
                                {getStatusBadge(event.status)}
                                <Badge color="purple">{event.type}</Badge>
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{event.title}</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 text-sm text-slate-600 dark:text-slate-400">
                            <div className="flex items-center gap-2 font-medium">
                                <Calendar size={18} className="text-blue-500" />
                                {dayjs(event.start).format('dddd, MMMM D, YYYY')}
                            </div>
                            <div className="flex items-center gap-2 font-medium">
                                <Clock size={18} className="text-blue-500" />
                                {dayjs(event.start).format('h:mm A')} - {dayjs(event.end).format('h:mm A')}
                            </div>
                            <div className="flex items-center gap-2 font-medium">
                                <MapPin size={18} className="text-blue-500" />
                                {event.location}
                            </div>
                            <div className="flex items-center gap-2 font-medium">
                                <Users size={18} className="text-blue-500" />
                                {event.attendeesCount} Attendees
                            </div>
                        </div>
                    </div>

                    <div>
                        <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-2">About Event</h4>
                        <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                            {event.description}
                        </p>
                    </div>

                    {event.attachments.length > 0 && (
                        <div>
                            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-3">Resources</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {event.attachments.map((att, idx) => (
                                    <button key={idx} className="flex items-center gap-3 p-3 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors cursor-pointer group text-left focus:outline-none focus:ring-2 focus:ring-blue-500">
                                        <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded text-blue-600 group-hover:scale-110 transition-transform">
                                            <FileText size={20} />
                                        </div>
                                        <div className="flex-1 overflow-hidden">
                                            <p className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">{att.name}</p>
                                            <p className="text-xs text-slate-500">Download</p>
                                        </div>
                                        <Download size={16} className="text-slate-400 group-hover:text-blue-500 transition-colors" />
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="p-5 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 bg-white dark:bg-slate-900 sticky bottom-0">
                    <Button variant="secondary" onClick={onClose}>Close</Button>
                    <Button className="flex items-center gap-2 shadow-lg">
                        Register Now <ArrowRight size={16} />
                    </Button>
                </div>
            </div>
        </div>
    );
};

export const StudentEvents = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'UPCOMING' | 'ONGOING' | 'PAST'>('ALL');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<typeof MOCK_EVENTS_DATA[0] | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [notifiedCount, setNotifiedCount] = useState(0); // Demo state for interactions

  const filteredEvents = useMemo(() => {
    return MOCK_EVENTS_DATA.filter(ev => {
        const matchesSearch = ev.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              ev.location.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = filterStatus === 'ALL' || ev.status === filterStatus;
        
        // Date Range Logic
        let matchesDate = true;
        if (filterStartDate) {
            // Event start date should be >= selected start date
            matchesDate = matchesDate && !dayjs(ev.start).isBefore(dayjs(filterStartDate).startOf('day'));
        }
        if (filterEndDate) {
            // Event start date should be <= selected end date
            matchesDate = matchesDate && !dayjs(ev.start).isAfter(dayjs(filterEndDate).endOf('day'));
        }

        return matchesSearch && matchesStatus && matchesDate;
    }).sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
  }, [searchQuery, filterStatus, filterStartDate, filterEndDate]);

  const nextEvent = useMemo(() => {
    const upcoming = MOCK_EVENTS_DATA
        .filter(e => e.status === 'UPCOMING' && new Date(e.start) > new Date())
        .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
    return upcoming[0] || null;
  }, []);

  const stats = useMemo(() => ({
      total: MOCK_EVENTS_DATA.length,
      upcoming: MOCK_EVENTS_DATA.filter(e => e.status === 'UPCOMING').length,
      ongoing: MOCK_EVENTS_DATA.filter(e => e.status === 'ONGOING').length,
      past: MOCK_EVENTS_DATA.filter(e => e.status === 'PAST').length
  }), []);

  const handleView = (event: typeof MOCK_EVENTS_DATA[0]) => {
      setSelectedEvent(event);
      setIsModalOpen(true);
  };

  const handleNotify = (e: React.MouseEvent) => {
      e.stopPropagation();
      setNotifiedCount(prev => prev + 1);
  };

  const clearFilters = () => {
      setSearchQuery('');
      setFilterStatus('ALL');
      setFilterStartDate('');
      setFilterEndDate('');
  };

  const getStatusColor = (status: string) => {
      switch(status) {
          case 'UPCOMING': return 'border-l-blue-500';
          case 'ONGOING': return 'border-l-emerald-500';
          case 'PAST': return 'border-l-slate-400';
          default: return 'border-l-slate-200';
      }
  };

  const getStatusBadge = (status: string) => {
      switch(status) {
          case 'UPCOMING': return <Badge color="blue">Upcoming</Badge>;
          case 'ONGOING': return <Badge color="green">Ongoing</Badge>;
          case 'PAST': return <Badge color="slate">Past</Badge>;
          default: return null;
      }
  };

  return (
    <Layout>
      <div className="events-section max-w-6xl mx-auto pb-12 space-y-8">
        
        <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-200">Event Management</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Organize and track campus activities.</p>
        </div>

        {/* Next Event Banner */}
        {nextEvent ? (
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-xl shadow-indigo-500/20 p-6 md:p-10 animate-in slide-in-from-top-4 duration-700">
                <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
                <div className="absolute bottom-0 left-0 -ml-10 -mb-10 w-40 h-40 bg-black/10 rounded-full blur-2xl"></div>
                
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                    <div className="space-y-4">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold tracking-wider uppercase border border-white/10">
                            <Star size={12} fill="currentColor" /> Next Event
                        </div>
                        <div>
                            <h2 className="text-3xl font-bold mb-2 drop-shadow-md">{nextEvent.title}</h2>
                            <div className="flex flex-wrap gap-x-6 gap-y-2 text-blue-50 text-sm font-medium">
                                <span className="flex items-center gap-1.5"><Calendar size={16} /> {dayjs(nextEvent.start).format('MMMM D, YYYY')}</span>
                                <span className="flex items-center gap-1.5"><Clock size={16} /> {dayjs(nextEvent.start).format('h:mm A')}</span>
                                <span className="flex items-center gap-1.5"><MapPin size={16} /> {nextEvent.location}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-4 min-w-[140px] text-center">
                        <p className="text-xs text-blue-100 uppercase font-bold tracking-wider mb-1">Starts In</p>
                        <div className="text-2xl font-bold">{dayjs(nextEvent.start).fromNow(true)}</div>
                    </div>
                </div>
            </div>
        ) : (
            <div className="rounded-2xl bg-gradient-to-r from-slate-700 to-slate-800 text-white p-8 text-center shadow-lg">
                <CheckCircle size={48} className="mx-auto mb-4 text-emerald-400 opacity-80" />
                <h2 className="text-2xl font-bold">All caught up!</h2>
                <p className="text-slate-300 mt-2">No upcoming events scheduled at the moment.</p>
            </div>
        )}

        {/* Summary Cards Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4 transition-transform hover:scale-[1.02]">
                <div className="p-3 bg-gradient-to-br from-slate-500 to-slate-600 text-white rounded-xl shadow-lg shadow-slate-500/20"><Calendar size={20} /></div>
                <div>
                    <div className="text-2xl font-bold text-slate-800 dark:text-slate-200">{stats.total}</div>
                    <div className="text-xs text-slate-500 uppercase tracking-wider font-bold">Total Events</div>
                </div>
            </div>
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4 transition-transform hover:scale-[1.02]">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl shadow-lg shadow-blue-500/20"><Clock size={20} /></div>
                <div>
                    <div className="text-2xl font-bold text-slate-800 dark:text-slate-200">{stats.upcoming}</div>
                    <div className="text-xs text-slate-500 uppercase tracking-wider font-bold">Upcoming</div>
                </div>
            </div>
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4 transition-transform hover:scale-[1.02]">
                <div className="p-3 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-xl shadow-lg shadow-emerald-500/20"><CheckCircle size={20} /></div>
                <div>
                    <div className="text-2xl font-bold text-slate-800 dark:text-slate-200">{stats.ongoing}</div>
                    <div className="text-xs text-slate-500 uppercase tracking-wider font-bold">Ongoing</div>
                </div>
            </div>
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4 transition-transform hover:scale-[1.02]">
                <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-xl shadow-lg shadow-purple-500/20"><Clock size={20} /></div>
                <div>
                    <div className="text-2xl font-bold text-slate-800 dark:text-slate-200">{stats.past}</div>
                    <div className="text-xs text-slate-500 uppercase tracking-wider font-bold">Past</div>
                </div>
            </div>
        </div>

        {/* Search + Filter Row */}
        <div className="flex flex-col lg:flex-row gap-4 p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm sticky top-20 z-30">
            <div className="relative flex-1 min-w-[250px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                    type="text"
                    placeholder="Search events by title or location..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
                />
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
                {/* Date Range Inputs */}
                <div className="flex items-center gap-2">
                    <div className="relative flex-1 sm:w-auto">
                        <input 
                            type="date" 
                            value={filterStartDate}
                            onChange={(e) => setFilterStartDate(e.target.value)}
                            className="w-full sm:w-auto pl-3 pr-2 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-shadow text-slate-600 dark:text-slate-300"
                            placeholder="Start Date"
                        />
                    </div>
                    <span className="text-slate-400 font-medium text-sm">to</span>
                    <div className="relative flex-1 sm:w-auto">
                         <input 
                            type="date" 
                            value={filterEndDate}
                            onChange={(e) => setFilterEndDate(e.target.value)}
                            className="w-full sm:w-auto pl-3 pr-2 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-shadow text-slate-600 dark:text-slate-300"
                            placeholder="End Date"
                        />
                    </div>
                </div>

                {/* Status Filter */}
                <div className="relative min-w-[180px]">
                    <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <select 
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value as any)}
                        className="w-full appearance-none pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer font-bold transition-shadow text-slate-700 dark:text-slate-300"
                    >
                        <option value="ALL">All Events</option>
                        <option value="UPCOMING">Upcoming</option>
                        <option value="ONGOING">Ongoing</option>
                        <option value="PAST">Past</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                </div>
            </div>
        </div>

        {/* Event List */}
        <div className="space-y-4">
            {filteredEvents.length === 0 ? (
                <div className="text-center py-16 bg-slate-50 dark:bg-slate-900 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 animate-in fade-in zoom-in-95">
                    <Calendar className="mx-auto text-slate-300 mb-4" size={48} />
                    <p className="text-slate-500 text-lg font-medium">No events found matching your criteria.</p>
                    <button onClick={clearFilters} className="mt-2 text-blue-600 hover:underline text-sm">Clear filters</button>
                </div>
            ) : (
                filteredEvents.map((event, idx) => (
                    <div 
                        key={event.id}
                        className={`group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all p-5 border-l-[6px] ${getStatusColor(event.status)} animate-in slide-in-from-bottom-4 fade-in fill-mode-backwards`}
                        style={{ animationDelay: `${idx * 50}ms` }}
                    >
                        <div className="flex flex-col md:flex-row gap-6">
                            {/* Date Block */}
                            <div className="hidden md:flex flex-col items-center justify-center min-w-[90px] p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 group-hover:border-blue-200 dark:group-hover:border-blue-800 transition-colors">
                                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{dayjs(event.start).format('MMM')}</span>
                                <span className="text-3xl font-black text-slate-800 dark:text-slate-200">{dayjs(event.start).format('DD')}</span>
                                <span className="text-xs font-bold text-slate-500 uppercase">{dayjs(event.start).format('ddd')}</span>
                            </div>

                            {/* Main Content */}
                            <div className="flex-1 space-y-2">
                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                    <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">{event.title}</h3>
                                    {getStatusBadge(event.status)}
                                    <Badge color="purple">{event.type}</Badge>
                                </div>

                                <div className="flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400">
                                    <span className="flex items-center gap-1.5 font-medium">
                                        <Clock size={16} className="text-slate-400" />
                                        {dayjs(event.start).format('h:mm A')} - {dayjs(event.end).format('h:mm A')}
                                    </span>
                                    <span className="flex items-center gap-1.5 font-medium">
                                        <MapPin size={16} className="text-slate-400" />
                                        {event.location}
                                    </span>
                                    <span className="flex items-center gap-1.5 font-medium">
                                        <Users size={16} className="text-slate-400" />
                                        {event.attendeesCount} registered
                                    </span>
                                </div>

                                <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 mt-2 max-w-3xl leading-relaxed">{event.description}</p>
                            </div>

                            {/* Actions */}
                            <div className="flex flex-row md:flex-col justify-start md:justify-center gap-2 md:min-w-[160px] md:border-l border-t md:border-t-0 border-slate-100 dark:border-slate-800 pt-4 md:pt-0 md:pl-6">
                                <Button variant="outline" className="flex-1 md:flex-none text-xs h-10 w-full justify-center border-slate-300" onClick={() => handleView(event)}>
                                    View Details
                                </Button>
                                {event.status === 'UPCOMING' ? (
                                    <Button className="flex-1 md:flex-none text-xs h-10 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md w-full justify-center" onClick={handleNotify}>
                                        <Bell size={14} className="mr-1.5" /> Notify Me
                                    </Button>
                                ) : (
                                    <Button variant="secondary" className="flex-1 md:flex-none text-xs h-10 w-full justify-center opacity-60" disabled>
                                        {event.status === 'PAST' ? 'Ended' : 'Active'}
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>
                ))
            )}
        </div>

        <AccessibleEventModal 
            isOpen={isModalOpen} 
            onClose={() => setIsModalOpen(false)} 
            event={selectedEvent} 
        />

      </div>
    </Layout>
  );
};
