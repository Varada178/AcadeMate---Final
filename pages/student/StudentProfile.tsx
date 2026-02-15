
import React, { useState, useRef } from 'react';
import { Layout } from '../../components/Layout';
import { Card, Button, Badge } from '../../components/UIComponents';
import { useAuthStore } from '../../store/authStore';
import { Student } from '../../types';
import { dataService } from '../../services/apiService';
import { 
    User, Mail, Phone, MapPin, Calendar, BookOpen, 
    Briefcase, Edit2, Save, X, Camera, Upload, Heart, Shield
} from 'lucide-react';

export const StudentProfile = () => {
  const { user, login } = useAuthStore();
  const student = user as Student;
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<Student>>(student);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!student) return null;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
        const updatedStudent = await dataService.updateStudentProfile(student.id, formData);
        login(updatedStudent); // Update global store
        setIsEditing(false);
    } catch (error) {
        console.error("Failed to update profile", error);
    } finally {
        setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData(student);
    setIsEditing(false);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        setLoading(true);
        try {
            const newAvatarUrl = await dataService.uploadProfilePicture(student.id, file);
            const updatedStudent = await dataService.updateStudentProfile(student.id, { avatar: newAvatarUrl });
            login(updatedStudent);
        } catch (error) {
            console.error("Failed to upload image", error);
        } finally {
            setLoading(false);
        }
    }
  };

  const SectionHeader = ({ icon: Icon, title }: { icon: any, title: string }) => (
    <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-100 dark:border-slate-800">
        <div className="bg-blue-50 dark:bg-blue-900/20 p-2 rounded text-blue-600 dark:text-blue-400">
            <Icon size={18} />
        </div>
        <h3 className="font-bold text-slate-800 dark:text-slate-200">{title}</h3>
    </div>
  );

  const Field = ({ label, value, name, editable = false, type = "text" }: { label: string, value?: string | number, name?: string, editable?: boolean, type?: string }) => (
    <div className="mb-4">
        <p className="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold mb-1">{label}</p>
        {isEditing && editable && name ? (
            <input 
                type={type}
                name={name}
                value={formData[name as keyof Student] || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            />
        ) : (
            <p className="font-medium text-slate-700 dark:text-slate-300 break-words">{value || 'N/A'}</p>
        )}
    </div>
  );

  return (
    <Layout>
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
                <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-200">Student Info</h1>
                <p className="text-slate-500">Manage your personal and academic details.</p>
            </div>
            <div className="flex gap-3">
                {isEditing ? (
                    <>
                        <Button variant="secondary" onClick={handleCancel} disabled={loading}>
                            <X size={18} /> Cancel
                        </Button>
                        <Button onClick={handleSave} disabled={loading}>
                            <Save size={18} /> {loading ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </>
                ) : (
                    <Button variant="outline" onClick={() => setIsEditing(true)}>
                        <Edit2 size={18} /> Edit Profile
                    </Button>
                )}
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column - Photo & Main Info */}
            <div className="space-y-6">
                <Card className="text-center p-6">
                    <div className="relative inline-block group mb-4">
                        <img 
                            src={student.avatar || `https://ui-avatars.com/api/?name=${student.firstName}+${student.lastName}&background=3b82f6&color=fff&size=128`} 
                            alt="Profile" 
                            className="w-32 h-32 rounded-full border-4 border-blue-100 dark:border-blue-900 object-cover shadow-md"
                        />
                        <div 
                            onClick={() => fileInputRef.current?.click()}
                            className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        >
                            <Camera className="text-white" size={24} />
                        </div>
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            className="hidden" 
                            accept="image/*"
                            onChange={handleFileChange}
                        />
                    </div>
                    
                    {isEditing ? (
                        <div className="grid grid-cols-2 gap-2 mb-2">
                             <input 
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleInputChange}
                                className="border rounded p-1 text-sm text-center bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                                placeholder="First Name"
                            />
                            <input 
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleInputChange}
                                className="border rounded p-1 text-sm text-center bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                                placeholder="Last Name"
                            />
                        </div>
                    ) : (
                        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">{student.firstName} {student.lastName}</h2>
                    )}
                    
                    <p className="text-blue-600 dark:text-blue-400 font-medium text-sm">{student.usn}</p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                        <Badge color="blue">{student.dept}</Badge>
                        <Badge color="purple">Sem {student.sem} - {student.section}</Badge>
                    </div>
                </Card>

                <Card title="Academic Summary">
                    <div className="space-y-4">
                        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
                            <span className="text-slate-500 text-sm">CGPA</span>
                            {isEditing ? (
                                <input 
                                    name="cgpa"
                                    type="number"
                                    step="0.01"
                                    value={formData.cgpa}
                                    onChange={handleInputChange}
                                    className="w-20 text-right border rounded p-1 text-sm bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                                />
                            ) : (
                                <span className="font-bold text-lg text-emerald-600">{student.cgpa}</span>
                            )}
                        </div>
                        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
                            <span className="text-slate-500 text-sm">Attendance</span>
                            <span className={`font-bold text-lg ${student.attendanceTotal < 75 ? 'text-red-500' : 'text-blue-600'}`}>
                                {student.attendanceTotal}%
                            </span>
                        </div>
                         <div className="flex justify-between items-center pb-2">
                            <span className="text-slate-500 text-sm">Batch</span>
                            {isEditing ? (
                                <input 
                                    name="batchYear"
                                    value={formData.batchYear}
                                    onChange={handleInputChange}
                                    className="w-24 text-right border rounded p-1 text-sm bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                                />
                            ) : (
                                <span className="font-medium">{student.batchYear || 'N/A'}</span>
                            )}
                        </div>
                    </div>
                </Card>
            </div>

            {/* Right Column - Details */}
            <div className="lg:col-span-2 space-y-6">
                {/* Personal Info */}
                <Card>
                    <SectionHeader icon={User} title="Personal Information" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
                        <Field label="Date of Birth" value={student.dob} name="dob" editable={true} type="date" />
                        <Field label="Blood Group" value={student.bloodGroup} name="bloodGroup" editable={true} />
                        <Field label="Email Address" value={student.email} name="email" editable={true} />
                        <Field label="Phone Number" value={student.phone} name="phone" editable={true} />
                        <Field label="Class Teacher" value={student.classTeacher} name="classTeacher" editable={false} />
                        <Field label="Department" value={student.dept} name="dept" editable={true} />
                    </div>
                </Card>

                {/* Family Info */}
                <Card>
                    <SectionHeader icon={Heart} title="Family Information" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
                        <Field label="Father's Name" value={student.fatherName} name="fatherName" editable={true} />
                        <Field label="Father's Phone" value={student.fatherPhone} name="fatherPhone" editable={true} />
                        <Field label="Mother's Name" value={student.motherName} name="motherName" editable={true} />
                        <Field label="Mother's Phone" value={student.motherPhone} name="motherPhone" editable={true} />
                    </div>
                </Card>

                {/* Emergency & Address */}
                <Card>
                    <div className="grid grid-cols-1 gap-6">
                        <div>
                            <SectionHeader icon={Shield} title="Emergency Contact" />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
                                <Field label="Emergency Number" value={student.emergencyPhone} name="emergencyPhone" editable={true} />
                            </div>
                        </div>
                        
                        <div>
                            <SectionHeader icon={MapPin} title="Address Details" />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
                                <div className="col-span-2 md:col-span-1">
                                     <p className="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold mb-1">Current Address</p>
                                     {isEditing ? (
                                        <textarea 
                                            name="address"
                                            value={formData.address || ''}
                                            onChange={handleInputChange}
                                            rows={3}
                                            className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                        />
                                     ) : (
                                        <p className="font-medium text-slate-700 dark:text-slate-300">{student.address}</p>
                                     )}
                                </div>
                                <div className="col-span-2 md:col-span-1 mt-4 md:mt-0">
                                     <p className="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold mb-1">Permanent Address</p>
                                     {isEditing ? (
                                        <textarea 
                                            name="permanentAddress"
                                            value={formData.permanentAddress || ''}
                                            onChange={handleInputChange}
                                            rows={3}
                                            className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                        />
                                     ) : (
                                        <p className="font-medium text-slate-700 dark:text-slate-300">{student.permanentAddress || student.address}</p>
                                     )}
                                </div>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
      </div>
    </Layout>
  );
};
