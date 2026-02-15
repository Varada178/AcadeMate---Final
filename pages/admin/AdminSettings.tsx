
import React, { useState, useEffect } from 'react';
import { Layout } from '../../components/Layout';
import { Card, Button } from '../../components/UIComponents';
import { dataService } from '../../services/apiService';
import { Admin } from '../../types';
import { Save, User, Lock, Bell, Camera, Shield } from 'lucide-react';

export const AdminSettings = () => {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [formData, setFormData] = useState<Partial<Admin>>({});
  const [passwordData, setPasswordData] = useState({ current: '', new: '', confirm: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
      loadSettings();
  }, []);

  const loadSettings = async () => {
      const data = await dataService.getAdminSettings();
      setAdmin(data);
      setFormData(data);
  };

  const handleSaveProfile = async () => {
      setSaving(true);
      const updated = await dataService.updateAdminSettings(formData);
      setAdmin(updated);
      setSaving(false);
      alert('Profile updated successfully.');
  };

  const handlePasswordChange = () => {
      if (passwordData.new !== passwordData.confirm) {
          alert('New passwords do not match.');
          return;
      }
      alert('Password updated successfully (Mock).');
      setPasswordData({ current: '', new: '', confirm: '' });
  };

  if (!admin) return null;

  return (
    <Layout>
        <div className="max-w-4xl mx-auto pb-12 space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Settings</h1>
                <p className="text-slate-500">Manage your admin profile and preferences.</p>
            </div>

            {/* Profile Card */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-center gap-8">
                <div className="relative group">
                    <img 
                        src={admin.avatar} 
                        alt="Admin" 
                        className="w-32 h-32 rounded-full object-cover border-4 border-slate-100 dark:border-slate-800 shadow-lg"
                    />
                    <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                        <Camera className="text-white" />
                    </div>
                </div>
                <div className="flex-1 text-center md:text-left">
                    <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{admin.firstName} {admin.lastName}</h2>
                        <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2 py-1 rounded border border-amber-200 flex items-center gap-1">
                            <Shield size={12} /> ADMIN
                        </span>
                    </div>
                    <p className="text-slate-500 font-medium">{admin.email}</p>
                    <p className="text-slate-400 text-sm mt-1">ID: {admin.username}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Personal Details */}
                <Card title="Personal Information">
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">First Name</label>
                                <input 
                                    className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                                    value={formData.firstName}
                                    onChange={e => setFormData({...formData, firstName: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Last Name</label>
                                <input 
                                    className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                                    value={formData.lastName}
                                    onChange={e => setFormData({...formData, lastName: e.target.value})}
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Email</label>
                            <input 
                                className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                                value={formData.email}
                                onChange={e => setFormData({...formData, email: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Phone</label>
                            <input 
                                className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                                value={formData.phone || ''}
                                onChange={e => setFormData({...formData, phone: e.target.value})}
                            />
                        </div>
                        <div className="pt-2">
                            <Button onClick={handleSaveProfile} disabled={saving} className="w-full justify-center">
                                {saving ? 'Saving...' : <><Save size={16} /> Update Profile</>}
                            </Button>
                        </div>
                    </div>
                </Card>

                {/* Security & Notifications */}
                <div className="space-y-8">
                    <Card title="Change Password">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Current Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                    <input 
                                        type="password"
                                        className="w-full pl-9 p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                                        value={passwordData.current}
                                        onChange={e => setPasswordData({...passwordData, current: e.target.value})}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">New Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                    <input 
                                        type="password"
                                        className="w-full pl-9 p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                                        value={passwordData.new}
                                        onChange={e => setPasswordData({...passwordData, new: e.target.value})}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Confirm New Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                    <input 
                                        type="password"
                                        className="w-full pl-9 p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                                        value={passwordData.confirm}
                                        onChange={e => setPasswordData({...passwordData, confirm: e.target.value})}
                                    />
                                </div>
                            </div>
                            <div className="pt-2">
                                <Button variant="secondary" onClick={handlePasswordChange} className="w-full justify-center">
                                    Change Password
                                </Button>
                            </div>
                        </div>
                    </Card>

                    <Card title="Notification Preferences">
                        <div className="space-y-4">
                            {['Email Alerts', 'SMS Notifications', 'Portal Alerts'].map((type, i) => (
                                <div key={i} className="flex items-center justify-between p-3 border border-slate-100 dark:border-slate-800 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <Bell size={18} className="text-slate-400" />
                                        <span className="font-medium text-sm text-slate-700 dark:text-slate-300">{type}</span>
                                    </div>
                                    <div className="relative inline-block w-10 mr-2 align-middle select-none transition duration-200 ease-in">
                                        <input type="checkbox" name="toggle" id={`toggle-${i}`} className="toggle-checkbox absolute block w-5 h-5 rounded-full bg-white border-4 appearance-none cursor-pointer checked:right-0 checked:border-green-400" defaultChecked />
                                        <label htmlFor={`toggle-${i}`} className="toggle-label block overflow-hidden h-5 rounded-full bg-slate-300 cursor-pointer checked:bg-green-400"></label>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    </Layout>
  );
};
