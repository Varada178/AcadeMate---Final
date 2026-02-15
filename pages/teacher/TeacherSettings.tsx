
import React, { useState } from 'react';
import { Layout } from '../../components/Layout';
import { Card, Button } from '../../components/UIComponents';
import { useAuthStore } from '../../store/authStore';
import { dataService } from '../../services/apiService';
import { Teacher } from '../../types';
import { User, Mail, Phone, Briefcase, Save, Lock, Camera } from 'lucide-react';

export const TeacherSettings = () => {
  const { user, login } = useAuthStore();
  const teacher = user as Teacher;
  
  const [formData, setFormData] = useState<Partial<Teacher>>(teacher);
  const [passwordData, setPasswordData] = useState({ old: '', new: '', confirm: '' });
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
      if(!user) return;
      setIsSaving(true);
      try {
          // Update profile logic
          const updated = await dataService.updateTeacherProfile(user.id, formData);
          login(updated);
          alert('Profile updated successfully!');
      } catch (e) {
          console.error(e);
      } finally {
          setIsSaving(false);
      }
  };

  const handleChangePassword = () => {
      if(passwordData.new !== passwordData.confirm) {
          alert("Passwords do not match");
          return;
      }
      // Call Supabase update password here in real app
      alert("Password updated successfully (Mock)");
      setPasswordData({ old: '', new: '', confirm: '' });
  };

  return (
    <Layout>
        <div className="max-w-3xl mx-auto pb-12 space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Settings</h1>
                <p className="text-slate-500">Manage your profile and security settings.</p>
            </div>

            <Card title="Profile Information">
                <div className="space-y-6">
                    <div className="flex items-center gap-6">
                        <div className="relative group">
                            <img src={teacher.avatar} alt="" className="w-24 h-24 rounded-full object-cover border-4 border-slate-100 dark:border-slate-800" />
                            <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                <Camera className="text-white" />
                            </div>
                        </div>
                        <div>
                            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">{teacher.firstName} {teacher.lastName}</h3>
                            <p className="text-slate-500 text-sm">{teacher.designation}</p>
                            <p className="text-slate-400 text-xs mt-1">ID: {teacher.teacherId}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">Full Name</label>
                            <div className="flex gap-2">
                                <input 
                                    className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" 
                                    value={formData.firstName} 
                                    onChange={e => setFormData({...formData, firstName: e.target.value})} 
                                />
                                <input 
                                    className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" 
                                    value={formData.lastName} 
                                    onChange={e => setFormData({...formData, lastName: e.target.value})} 
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">Email</label>
                            <input 
                                className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" 
                                value={formData.email} 
                                onChange={e => setFormData({...formData, email: e.target.value})} 
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">Phone</label>
                            <input 
                                className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" 
                                value={formData.phone} 
                                onChange={e => setFormData({...formData, phone: e.target.value})} 
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold mb-2 text-slate-400">Department (Read Only)</label>
                            <input 
                                className="w-full p-2 border rounded-lg bg-slate-100 dark:bg-slate-950 text-slate-500 cursor-not-allowed" 
                                value={teacher.department} 
                                disabled 
                            />
                        </div>
                    </div>

                    <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
                        <Button onClick={handleSave} disabled={isSaving}>
                            <Save size={18} className="mr-2" /> Save Changes
                        </Button>
                    </div>
                </div>
            </Card>

            <Card title="Security">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">Current Password</label>
                        <input type="password" className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" value={passwordData.old} onChange={e => setPasswordData({...passwordData, old: e.target.value})} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">New Password</label>
                            <input type="password" className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" value={passwordData.new} onChange={e => setPasswordData({...passwordData, new: e.target.value})} />
                        </div>
                        <div>
                            <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">Confirm New Password</label>
                            <input type="password" className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" value={passwordData.confirm} onChange={e => setPasswordData({...passwordData, confirm: e.target.value})} />
                        </div>
                    </div>
                    <div className="flex justify-end pt-2">
                        <Button variant="secondary" onClick={handleChangePassword}>
                            <Lock size={18} className="mr-2" /> Update Password
                        </Button>
                    </div>
                </div>
            </Card>
        </div>
    </Layout>
  );
};
