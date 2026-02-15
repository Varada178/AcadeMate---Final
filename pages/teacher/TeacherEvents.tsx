
import React, { useEffect, useState } from 'react';
import { Layout } from '../../components/Layout';
import { Card, Badge } from '../../components/UIComponents';
import { dataService } from '../../services/apiService';
import { Event } from '../../types';
import { Calendar, MapPin, Clock, Users } from 'lucide-react';

export const TeacherEvents = () => {
  const [events, setEvents] = useState<Event[]>([]);

  useEffect(() => {
      // Filter only upcoming events
      dataService.getEvents().then(all => {
          const upcoming = all.filter(e => new Date(e.date) >= new Date()).sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
          setEvents(upcoming);
      });
  }, []);

  return (
    <Layout>
        <div className="max-w-5xl mx-auto pb-12">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Upcoming Events</h1>
                <p className="text-slate-500">Schedule of college activities and academic events.</p>
            </div>

            <div className="space-y-6">
                {events.map(event => (
                    <Card key={event.id} className="border-l-4 border-l-purple-500 hover:shadow-md transition-all">
                        <div className="flex flex-col md:flex-row gap-6">
                            {/* Date Block */}
                            <div className="flex flex-col items-center justify-center min-w-[100px] bg-slate-50 dark:bg-slate-900 rounded-xl p-4 border border-slate-100 dark:border-slate-800">
                                <span className="text-xs font-bold text-purple-600 uppercase tracking-wider">{new Date(event.date).toLocaleString('default', { month: 'short' })}</span>
                                <span className="text-3xl font-black text-slate-800 dark:text-slate-200">{new Date(event.date).getDate()}</span>
                                <span className="text-xs font-medium text-slate-500">{new Date(event.date).toLocaleString('default', { weekday: 'short' })}</span>
                            </div>

                            <div className="flex-1 space-y-3">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">{event.title}</h3>
                                    <Badge color="blue">{event.type}</Badge>
                                </div>
                                
                                <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                                    <span className="flex items-center gap-1.5"><Clock size={16} /> {new Date(event.date).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}</span>
                                    <span className="flex items-center gap-1.5"><MapPin size={16} /> {event.location}</span>
                                    {event.targetGroup && <span className="flex items-center gap-1.5"><Users size={16} /> {event.targetGroup}</span>}
                                </div>

                                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                                    {event.description}
                                </p>
                            </div>
                        </div>
                    </Card>
                ))}

                {events.length === 0 && (
                    <div className="text-center py-16 text-slate-500 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300">
                        <Calendar size={48} className="mx-auto mb-4 opacity-20" />
                        <p>No upcoming events found.</p>
                    </div>
                )}
            </div>
        </div>
    </Layout>
  );
};
