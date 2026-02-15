
import { User, Assignment, Exam, Event, Notification, AuditLog, Submission, SubjectPerformance, TimetableEntry, Student, Role, TeacherStats, ClassSession, Activity, Teacher, MarksRecord, MarksHistory, Admin, ExamSubmission, Report, AttendanceSession, AttendanceRecord, AttendanceAudit, StudentPerformanceProfile, TeacherPerformanceProfile, AssessmentItem, TeacherMetric, AttendanceDetectionResult, WarningTemplate, NotificationLog } from '../types';
import { SEED_STUDENTS, SEED_TEACHERS, SEED_ADMIN, SEED_ASSIGNMENTS, SEED_EXAMS, SEED_EVENTS, SEED_LOGS, SEED_PERFORMANCE, SEED_TIMETABLE, SEED_NOTIFICATIONS, SEED_TEACHER_STATS, SEED_UPCOMING_CLASSES, SEED_RECENT_ACTIVITY, SEED_SUBMISSIONS, SEED_MARKS_RECORDS, SEED_MARKS_HISTORY, SEED_EXAM_SUBMISSIONS, SEED_REPORTS, SEED_ATTENDANCE_SESSIONS, SEED_WARNING_TEMPLATES, SEED_NOTIFICATION_LOGS } from './mockData';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// --- Initialization ---
const initializeData = () => {
  if (!localStorage.getItem('assignments')) localStorage.setItem('assignments', JSON.stringify(SEED_ASSIGNMENTS));
  if (!localStorage.getItem('submissions')) localStorage.setItem('submissions', JSON.stringify(SEED_SUBMISSIONS));
  if (!localStorage.getItem('exams')) localStorage.setItem('exams', JSON.stringify(SEED_EXAMS));
  if (!localStorage.getItem('examSubmissions')) localStorage.setItem('examSubmissions', JSON.stringify(SEED_EXAM_SUBMISSIONS));
  if (!localStorage.getItem('events')) localStorage.setItem('events', JSON.stringify(SEED_EVENTS));
  if (!localStorage.getItem('notifications')) localStorage.setItem('notifications', JSON.stringify(SEED_NOTIFICATIONS));
  if (!localStorage.getItem('auditLogs')) localStorage.setItem('auditLogs', JSON.stringify(SEED_LOGS));
  if (!localStorage.getItem('students')) localStorage.setItem('students', JSON.stringify(SEED_STUDENTS));
  if (!localStorage.getItem('teachers')) localStorage.setItem('teachers', JSON.stringify(SEED_TEACHERS));
  if (!localStorage.getItem('marksRecords')) localStorage.setItem('marksRecords', JSON.stringify(SEED_MARKS_RECORDS));
  if (!localStorage.getItem('marksHistory')) localStorage.setItem('marksHistory', JSON.stringify(SEED_MARKS_HISTORY));
  if (!localStorage.getItem('adminSettings')) localStorage.setItem('adminSettings', JSON.stringify(SEED_ADMIN[0]));
  if (!localStorage.getItem('reports')) localStorage.setItem('reports', JSON.stringify(SEED_REPORTS));
  if (!localStorage.getItem('attendanceSessions')) localStorage.setItem('attendanceSessions', JSON.stringify(SEED_ATTENDANCE_SESSIONS));
  if (!localStorage.getItem('warningTemplates')) localStorage.setItem('warningTemplates', JSON.stringify(SEED_WARNING_TEMPLATES));
  if (!localStorage.getItem('notificationLogs')) localStorage.setItem('notificationLogs', JSON.stringify(SEED_NOTIFICATION_LOGS));
};

initializeData();

const getLocal = <T>(key: string): T[] => JSON.parse(localStorage.getItem(key) || '[]');
const setLocal = (key: string, data: any) => localStorage.setItem(key, JSON.stringify(data));

// --- Auth Service ---
export const authService = {
  login: async (username: string, password: string, role: Role): Promise<User> => {
    await delay(800);
    
    let user: User | undefined;

    // Strict lookup based on CSV data populated in mockData.ts
    if (role === 'STUDENT') {
        user = SEED_STUDENTS.find(u => u.username === username && u.password === password);
    } else if (role === 'TEACHER') {
        user = SEED_TEACHERS.find(u => u.username === username && u.password === password);
    } else if (role === 'ADMIN') {
        user = SEED_ADMIN.find(u => u.username === username && u.password === password);
    }

    if (!user) {
        let idExists = false;
        if (role === 'STUDENT') idExists = SEED_STUDENTS.some(u => u.username === username);
        else if (role === 'TEACHER') idExists = SEED_TEACHERS.some(u => u.username === username);
        else if (role === 'ADMIN') idExists = SEED_ADMIN.some(u => u.username === username);

        if (idExists) {
             throw new Error('Invalid password');
        } else {
             throw new Error(`Invalid ${role.toLowerCase()} ID`);
        }
    }

    return user;
  }
};

// --- Data Service ---
export const dataService = {
  // Students
  getAllStudents: async (): Promise<Student[]> => {
      await delay(400);
      return getLocal<Student>('students');
  },

  getStudentsBySection: async (section: string): Promise<Student[]> => {
      await delay(300);
      const students = getLocal<Student>('students');
      // In a real app, you'd also filter by semester or department
      return students.filter(s => s.section === section);
  },

  createStudent: async (student: Student) => {
      await delay(500);
      const students = getLocal<Student>('students');
      setLocal('students', [student, ...students]);
  },

  deleteStudent: async (id: string) => {
      await delay(300);
      const students = getLocal<Student>('students');
      setLocal('students', students.filter(s => s.id !== id));
  },

  updateStudentProfile: async (id: string, data: Partial<Student>): Promise<Student> => {
    await delay(500);
    const students = getLocal<Student>('students');
    const idx = students.findIndex(s => s.id === id);
    if (idx === -1) throw new Error('Student not found');
    
    const updatedStudent = { ...students[idx], ...data };
    students[idx] = updatedStudent;
    setLocal('students', students);
    return updatedStudent;
  },

  uploadProfilePicture: async (id: string, file: File): Promise<string> => {
      await delay(1000);
      return URL.createObjectURL(file);
  },

  // Teachers
  getAllTeachers: async (): Promise<Teacher[]> => {
      await delay(400);
      return getLocal<Teacher>('teachers');
  },

  createTeacher: async (teacher: Teacher) => {
      await delay(500);
      const teachers = getLocal<Teacher>('teachers');
      setLocal('teachers', [teacher, ...teachers]);
  },

  deleteTeacher: async (id: string) => {
      await delay(300);
      const teachers = getLocal<Teacher>('teachers');
      setLocal('teachers', teachers.filter(t => t.id !== id));
  },

  updateTeacherProfile: async (id: string, data: Partial<Teacher>): Promise<Teacher> => {
      await delay(500);
      const teachers = getLocal<Teacher>('teachers');
      const idx = teachers.findIndex(t => t.id === id);
      if (idx !== -1) {
          const updated = { ...teachers[idx], ...data };
          teachers[idx] = updated;
          setLocal('teachers', teachers);
          return updated;
      }
      throw new Error('Teacher not found');
  },

  getTeacherSubjects: async (teacherId: string): Promise<string[]> => {
      await delay(300);
      const teachers = getLocal<Teacher>('teachers');
      const teacher = teachers.find(t => t.id === teacherId);
      return teacher?.subjects || [];
  },

  // Assignments
  getAssignments: async (studentId?: string): Promise<Assignment[]> => {
      await delay(400);
      const assignments = getLocal<Assignment>('assignments');
      
      if (studentId) {
          const submissions = getLocal<Submission>('submissions');
          return assignments.map(a => {
              const sub = submissions.find(s => s.assignmentId === a.id && (s.studentId === studentId || s.student_usn === studentId));
              let status: any = 'PENDING';
              
              if (sub) {
                  status = 'SUBMITTED';
              } else if (new Date(a.dueDate) < new Date()) {
                  status = 'OVERDUE';
              }

              return {
                  ...a,
                  status: status,
                  obtainedMarks: sub?.grade,
                  feedback: sub?.feedback
              };
          });
      }
      return assignments;
  },

  createAssignment: async (assignment: Assignment, teacher: User) => {
      await delay(500);
      const current = getLocal<Assignment>('assignments');
      setLocal('assignments', [assignment, ...current]);
  },

  deleteAssignment: async (id: string, teacher: User) => {
      await delay(300);
      const current = getLocal<Assignment>('assignments');
      setLocal('assignments', current.filter(a => a.id !== id));
  },

  submitAssignment: async (assignmentId: string, file: File, studentId: string, comment?: string) => {
      await delay(800);
      const submissions = getLocal<Submission>('submissions');
      const assignments = getLocal<Assignment>('assignments');
      
      const newSubmission: Submission = {
          id: `sub_${Date.now()}`,
          assignmentId: assignmentId,
          assignment_id: assignmentId,
          studentId: studentId,
          student_usn: studentId,
          files: [{
              id: `f_${Date.now()}`,
              name: file.name,
              url: URL.createObjectURL(file),
              size: file.size,
              type: file.type
          }],
          submittedAt: new Date().toISOString(),
          submitted_at: new Date().toISOString(),
          status: 'SUBMITTED',
          comment: comment
      };
      
      const filteredSubs = submissions.filter(s => !(s.assignmentId === assignmentId && s.studentId === studentId));
      setLocal('submissions', [...filteredSubs, newSubmission]);

      const aIdx = assignments.findIndex(a => a.id === assignmentId);
      if (aIdx !== -1) {
          assignments[aIdx].submissionsCount = (assignments[aIdx].submissionsCount || 0) + 1;
          assignments[aIdx].submissions_count = (assignments[aIdx].submissions_count || 0) + 1;
          setLocal('assignments', assignments);
      }
  },

  getStudentPerformance: async (studentId: string): Promise<SubjectPerformance[]> => {
      await delay(300);
      return SEED_PERFORMANCE;
  },

  // Marks Management
  getMarksRecords: async (subjectCode: string, semester: number, section: string, academicYear: string): Promise<MarksRecord[]> => {
    await delay(600); // Simulate network latency
    const allRecords = getLocal<MarksRecord>('marksRecords');
    const students = getLocal<Student>('students');
    
    // Filter students by Semester and Section (Simulating DB Query)
    const eligibleStudents = students.filter(s => s.sem === semester && s.section === section);
    
    // Perform Left Join: Students -> Marks
    const mergedRecords = eligibleStudents.map(student => {
        // Try to find existing record
        const existing = allRecords.find(r => r.studentId === student.id && r.subjectCode === subjectCode);
        
        if (existing) return existing;
        
        // Return blank record if none exists (Prepare for Insert)
        return {
            id: `temp_${student.id}_${subjectCode}`,
            studentId: student.id,
            studentName: `${student.firstName} ${student.lastName}`,
            studentUsn: student.usn,
            subjectCode: subjectCode,
            semester: semester,
            status: 'PENDING'
        } as MarksRecord;
    });

    return mergedRecords;
  },

  saveMarksRecords: async (records: MarksRecord[], updatedBy: string) => {
      await delay(800);
      const allRecords = getLocal<MarksRecord>('marksRecords');
      const history = getLocal<MarksHistory>('marksHistory');
      
      const newRecords = [...allRecords];
      
      records.forEach(updatedRecord => {
          // Check for existing record to UPSERT
          const idx = newRecords.findIndex(r => r.studentId === updatedRecord.studentId && r.subjectCode === updatedRecord.subjectCode);
          
          const recordToSave = {
             ...updatedRecord,
             lastUpdated: new Date().toISOString(),
             updatedBy: updatedBy,
             status: 'SAVED' as const
          };

          if (idx !== -1) {
              // Update existing
              if (newRecords[idx].cie1 !== recordToSave.cie1) {
                  history.push({
                      id: `h_${Date.now()}_${Math.random()}`,
                      marksRecordId: newRecords[idx].id,
                      field: 'CIE1',
                      oldValue: newRecords[idx].cie1 || '-',
                      newValue: recordToSave.cie1 || '-',
                      updatedBy: updatedBy,
                      timestamp: new Date().toISOString()
                  });
              }
              newRecords[idx] = recordToSave;
          } else {
              // Insert new
              recordToSave.id = `mr_${Date.now()}_${Math.random()}`;
              newRecords.push(recordToSave);
          }
      });

      setLocal('marksRecords', newRecords);
      setLocal('marksHistory', history);
  },

  getMarksHistory: async (studentId: string, subjectCode: string): Promise<MarksHistory[]> => {
      await delay(300);
      const allRecords = getLocal<MarksRecord>('marksRecords');
      const record = allRecords.find(r => r.studentId === studentId && r.subjectCode === subjectCode);
      if (!record) return [];
      
      const history = getLocal<MarksHistory>('marksHistory');
      return history.filter(h => h.marksRecordId === record.id).sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  },

  // --- Exams Service ---
  getExams: async (): Promise<Exam[]> => {
      await delay(300);
      return getLocal('exams');
  },

  createExam: async (exam: Exam) => {
      await delay(500);
      const exams = getLocal<Exam>('exams');
      setLocal('exams', [exam, ...exams]);
  },

  updateExam: async (exam: Exam) => {
      await delay(300);
      const exams = getLocal<Exam>('exams');
      const idx = exams.findIndex(e => e.id === exam.id);
      if (idx !== -1) {
          exams[idx] = exam;
          setLocal('exams', exams);
      }
  },

  deleteExam: async (id: string) => {
      await delay(300);
      const exams = getLocal<Exam>('exams');
      setLocal('exams', exams.filter(e => e.id !== id));
  },

  getExamSubmissions: async (examId: string): Promise<ExamSubmission[]> => {
      await delay(400);
      const allSubmissions = getLocal<ExamSubmission>('examSubmissions');
      return allSubmissions.filter(s => s.examId === examId);
  },

  gradeExamSubmission: async (submissionId: string, marks: number, feedback: string) => {
      await delay(500);
      const submissions = getLocal<ExamSubmission>('examSubmissions');
      const idx = submissions.findIndex(s => s.id === submissionId);
      if (idx !== -1) {
          submissions[idx].marksObtained = marks;
          submissions[idx].feedback = feedback;
          submissions[idx].status = 'CHECKED';
          setLocal('examSubmissions', submissions);
      }
  },

  // --- Events Service ---
  getEvents: async (): Promise<Event[]> => {
      await delay(300);
      return getLocal('events');
  },

  createEvent: async (event: Event) => {
      await delay(500);
      const events = getLocal<Event>('events');
      setLocal('events', [event, ...events]);
  },

  rsvpEvent: async (eventId: string, status: string) => {
      await delay(300);
      const events = getLocal<Event>('events');
      const idx = events.findIndex(e => e.id === eventId);
      if (idx !== -1) {
          events[idx].rsvpStatus = status as any;
          setLocal('events', events);
      }
  },

  // --- Reports Service ---
  getReports: async (senderId: string): Promise<Report[]> => {
      await delay(300);
      const reports = getLocal<Report>('reports');
      return reports.filter(r => r.senderId === senderId);
  },

  sendReport: async (report: Report) => {
      await delay(500);
      const reports = getLocal<Report>('reports');
      setLocal('reports', [report, ...reports]);
  },

  // Generic
  getNotifications: async (): Promise<Notification[]> => {
      await delay(200);
      return getLocal('notifications');
  },

  getTeacherStats: async (): Promise<TeacherStats> => {
      await delay(300);
      return SEED_TEACHER_STATS;
  },

  getUpcomingClasses: async (): Promise<ClassSession[]> => {
      await delay(300);
      return SEED_UPCOMING_CLASSES;
  },

  getRecentActivity: async (): Promise<Activity[]> => {
      await delay(300);
      return SEED_RECENT_ACTIVITY;
  },
  
  getDashboardStats: async () => {
      await delay(400);
      const students = getLocal<Student>('students');
      const teachers = getLocal<Teacher>('teachers');
      const assignments = getLocal<Assignment>('assignments');
      return {
          students: students.length,
          teachers: teachers.length,
          courses: 12,
          activeAssignments: assignments.length
      };
  },

  // Admin Settings
  getAdminSettings: async (): Promise<Admin> => {
      await delay(300);
      return JSON.parse(localStorage.getItem('adminSettings') || JSON.stringify(SEED_ADMIN[0]));
  },

  updateAdminSettings: async (settings: Partial<Admin>) => {
      await delay(500);
      const current = await dataService.getAdminSettings();
      const updated = { ...current, ...settings };
      localStorage.setItem('adminSettings', JSON.stringify(updated));
      return updated;
  },

  // --- HOD / PERFORMANCE ANALYTICS ---
  
  getStudentPerformanceProfile: async (studentId: string): Promise<StudentPerformanceProfile | null> => {
      await delay(600);
      const students = getLocal<Student>('students');
      const student = students.find(s => s.id === studentId);
      
      if (!student) return null;

      // Mock Assessments Data
      const assessments: AssessmentItem[] = [
          { id: 'a1', subject: 'Machine Learning', subjectCode: '21CS71', type: 'CIE1', date: '2023-10-15', score: 42, maxScore: 50, weightage: 20, grade: 'A', status: 'PUBLISHED', updatedAt: '2023-10-20', updatedBy: 'Teacher 101' },
          { id: 'a2', subject: 'Machine Learning', subjectCode: '21CS71', type: 'CIE2', date: '2023-11-20', score: 38, maxScore: 50, weightage: 20, grade: 'B', status: 'PUBLISHED', updatedAt: '2023-11-25', updatedBy: 'Teacher 101' },
          { id: 'a3', subject: 'Big Data Analytics', subjectCode: '21CS72', type: 'CIE1', date: '2023-10-16', score: 45, maxScore: 50, weightage: 20, grade: 'S', status: 'PUBLISHED', updatedAt: '2023-10-21', updatedBy: 'Teacher 102' },
          { id: 'a4', subject: 'Web Technologies', subjectCode: '21CS63', type: 'SEE', date: '2023-06-15', score: 89, maxScore: 100, weightage: 60, grade: 'S', status: 'PUBLISHED', updatedAt: '2023-07-01', updatedBy: 'System' },
      ];

      return {
          student,
          kpi: {
              avgScore: 78.5,
              attendancePercentage: student.attendanceTotal,
              rank: 5,
              totalStudents: 60,
              creditsEarned: 112
          },
          assessments,
          attendanceTrend: Array.from({length: 10}, (_, i) => ({
              date: new Date(Date.now() - i * 86400000).toISOString().split('T')[0],
              present: Math.random() > 0.1
          })).reverse(),
          subjectAverages: [
              { subject: 'ML', studentAvg: 80, classAvg: 75 },
              { subject: 'BDA', studentAvg: 90, classAvg: 72 },
              { subject: 'IoT', studentAvg: 65, classAvg: 78 }
          ]
      };
  },

  updateStudentScore: async (recordId: string, newScore: number, reason: string, adminUser: User) => {
      await delay(500);
      // In a real app, update DB and create audit log
      const log: AuditLog = {
          id: `aud_${Date.now()}`,
          actorId: adminUser.id,
          actorName: `${adminUser.firstName} ${adminUser.lastName}`,
          role: adminUser.role,
          action: 'UPDATE_SCORE',
          target: `Record ${recordId}`,
          timestamp: new Date().toISOString(),
          entityType: 'STUDENT_MARK',
          entityId: recordId,
          newValue: newScore,
          reason
      };
      
      const logs = getLocal<AuditLog>('auditLogs');
      setLocal('auditLogs', [log, ...logs]);
      
      return true;
  },

  getTeacherPerformanceProfile: async (teacherId: string): Promise<TeacherPerformanceProfile | null> => {
      await delay(600);
      const teachers = getLocal<Teacher>('teachers');
      const teacher = teachers.find(t => t.id === teacherId);
      
      if (!teacher) return null;

      const metrics: TeacherMetric[] = [
          { id: 'm1', metricType: 'FEEDBACK_SCORE', value: 4.2, max: 5, date: '2023-12-01', comments: 'Good engagement, needs more practical examples.' },
          { id: 'm2', metricType: 'SYLLABUS_COMPLETION', value: 95, max: 100, date: '2023-12-15', comments: 'On track.' },
          { id: 'm3', metricType: 'RESEARCH_PUBLICATION', value: 2, max: 5, date: '2023-01-01', comments: 'Published 2 IEEE papers.' }
      ];

      return {
          teacher,
          kpi: {
              avgStudentImprovement: 12, // 12% improvement
              avgFeedbackScore: 4.2,
              avgPassPercentage: 88,
              classesTaught: 450
          },
          metrics,
          feedbackTrend: [
              { month: 'Aug', score: 3.8 },
              { month: 'Sep', score: 4.0 },
              { month: 'Oct', score: 4.1 },
              { month: 'Nov', score: 4.3 },
              { month: 'Dec', score: 4.2 }
          ],
          comparativeStats: [
              { category: 'Pass Rate', teacherScore: 88, deptAvg: 82 },
              { category: 'Feedback', teacherScore: 84, deptAvg: 78 }, // Normalized to 100
              { category: 'Attendance', teacherScore: 92, deptAvg: 85 }
          ]
      };
  },

  updateTeacherMetric: async (metricId: string, value: number, reason: string, adminUser: User) => {
      await delay(500);
      // Audit Log logic similar to student score update
      return true;
  }
};

export const attendanceService = {
    getSessions: async (teacherId: string, subject?: string): Promise<AttendanceSession[]> => {
        await delay(400);
        const allSessions = getLocal<AttendanceSession>('attendanceSessions');
        return allSessions
            .filter(s => s.teacherId === teacherId && (!subject || s.subjectCode === subject))
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },

    checkSessionExists: async (teacherId: string, subject: string, section: string, date: string, time: string): Promise<AttendanceSession | undefined> => {
        await delay(200);
        const allSessions = getLocal<AttendanceSession>('attendanceSessions');
        return allSessions.find(s => 
            s.teacherId === teacherId &&
            s.subjectCode === subject && 
            s.section === section &&
            s.date === date && 
            s.time === time
        );
    },

    createSession: async (session: AttendanceSession) => {
        await delay(500);
        const allSessions = getLocal<AttendanceSession>('attendanceSessions');
        // Check for duplicate session (same subject, date, time)
        const exists = allSessions.find(s => 
            s.subjectCode === session.subjectCode && 
            s.date === session.date && 
            s.time === session.time &&
            s.section === session.section
        );
        
        if (exists) {
            // Update existing
            const index = allSessions.indexOf(exists);
            allSessions[index] = { ...session, id: exists.id, updatedAt: new Date().toISOString() };
        } else {
            allSessions.unshift(session);
        }
        setLocal('attendanceSessions', allSessions);
        return session;
    },

    recognizeFaces: async (imageBlob: Blob, expectedStudents: Student[]): Promise<AttendanceRecord[]> => {
        await delay(2000); // Simulate processing time
        
        // Mock Face Matching Logic:
        // 1. Randomly select 70-90% of students as 'detected'
        // 2. Assign confidence scores between 0.6 and 0.99
        
        const detectedRecords: AttendanceRecord[] = expectedStudents.map(student => {
            const isDetected = Math.random() > 0.2; // 80% chance of being detected
            if (!isDetected) return null;

            const record: AttendanceRecord = {
                studentId: student.id,
                status: 'PRESENT' as const,
                confidence: parseFloat((0.6 + Math.random() * 0.39).toFixed(2)), // 0.60 to 0.99
                remarks: 'Auto-detected via Camera',
                timestamp: new Date().toISOString()
            };
            return record;
        }).filter((r): r is AttendanceRecord => r !== null);

        return detectedRecords;
    },

    // --- NEW: Warning Center & Export Logic ---

    detectLowAttendance: async (threshold: number, section?: string): Promise<AttendanceDetectionResult[]> => {
        await delay(500);
        const students = getLocal<Student>('students');
        let filtered = students;
        if(section) filtered = students.filter(s => s.section === section);

        // Filter by threshold
        return filtered
            .filter(s => s.attendanceTotal < threshold)
            .map(s => ({
                student: s,
                attendancePercent: s.attendanceTotal,
                daysPresent: Math.floor((s.attendanceTotal / 100) * 60), // Mock calc
                daysTotal: 60,
                lastAbsence: new Date(Date.now() - Math.random() * 5 * 86400000).toISOString().split('T')[0]
            }));
    },

    getTemplates: async (): Promise<WarningTemplate[]> => {
        await delay(200);
        return getLocal('warningTemplates');
    },

    sendWarning: async (studentIds: string[], template: WarningTemplate, channels: string[], sender: User): Promise<number> => {
        await delay(1000); // Simulate sending queue
        const logs = getLocal<NotificationLog>('notificationLogs');
        const students = getLocal<Student>('students');
        
        let count = 0;
        const newLogs: NotificationLog[] = [];

        studentIds.forEach(id => {
            const st = students.find(s => s.id === id);
            if (!st) return;

            // Create personalized message
            const msg = template.body
                .replace('{StudentName}', `${st.firstName} ${st.lastName}`)
                .replace('{AttendancePercent}', st.attendanceTotal.toString());

            channels.forEach(ch => {
                newLogs.push({
                    id: `nl_${Date.now()}_${Math.random()}`,
                    recipientId: st.id,
                    recipientName: `${st.firstName} ${st.lastName}`,
                    recipientRole: 'STUDENT',
                    channel: ch as any,
                    type: 'ATTENDANCE_WARNING',
                    message: msg,
                    status: 'SENT',
                    sentAt: new Date().toISOString(),
                    sentBy: sender.username
                });
                count++;
            });
        });

        setLocal('notificationLogs', [...newLogs, ...logs]);
        return count;
    },

    getNotificationLogs: async (): Promise<NotificationLog[]> => {
        await delay(300);
        return getLocal('notificationLogs');
    },

    // Mock CSV Export Generation
    exportAttendanceDayWise: async (fromDate: string, toDate: string): Promise<string> => {
        await delay(1500); // Simulate large data processing
        const sessions = getLocal<AttendanceSession>('attendanceSessions');
        
        // Headers
        let csv = 'Date,Time,Subject,Section,Student Name,USN,Status,Remarks\n';
        
        // Filter sessions within date range
        const filteredSessions = sessions.filter(s => s.date >= fromDate && s.date <= toDate);
        const students = getLocal<Student>('students'); // Need for names

        filteredSessions.forEach(sess => {
            sess.records.forEach(rec => {
                const st = students.find(s => s.id === rec.studentId);
                const name = st ? `${st.firstName} ${st.lastName}` : 'Unknown';
                const usn = st ? st.usn : rec.studentId;
                csv += `${sess.date},${sess.time},${sess.subjectCode},${sess.section},${name},${usn},${rec.status},${rec.remarks || ''}\n`;
            });
        });

        return csv;
    }
};

export const auditService = {
  getLogs: async (): Promise<AuditLog[]> => {
    await delay(300);
    return getLocal('auditLogs');
  }
};
