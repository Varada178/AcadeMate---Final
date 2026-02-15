

export type Role = 'STUDENT' | 'TEACHER' | 'ADMIN';

export interface User {
  id: string;
  username: string;
  password?: string; // Added for mock authentication
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
  avatar?: string;
  phone?: string;
}

export interface Student extends User {
  role: 'STUDENT';
  usn: string;
  sem: number;
  section: string;
  dept: string;
  cgpa: number;
  attendanceTotal: number;
  dob: string;
  bloodGroup?: string;
  address?: string;
  status?: 'Active' | 'Inactive' | 'Dropped';
  
  // Extended Profile Fields
  classTeacher?: string;
  batchYear?: string;
  fatherName?: string;
  fatherPhone?: string;
  motherName?: string;
  motherPhone?: string;
  emergencyPhone?: string;
  permanentAddress?: string;
}

export interface Teacher extends User {
  role: 'TEACHER';
  teacherId: string;
  subjects: string[];
  department?: string;
  designation?: string;
  status?: 'Active' | 'Inactive';
  joiningDate?: string;
}

export interface Admin extends User {
  role: 'ADMIN';
  notifications?: {
    email: boolean;
    sms: boolean;
    portal: boolean;
  };
}

export interface TeacherStats {
  totalStudents: number;
  averageAttendance: number;
  pendingAssignments: number;
  upcomingExams: number;
}

export interface ClassSession {
  id: string;
  subject: string;
  section: string;
  time: string;
  room: string;
  topic?: string;
  isToday: boolean;
  status: 'UPCOMING' | 'COMPLETED' | 'CANCELLED';
}

export interface Activity {
  id: string;
  type: 'SUBMISSION' | 'ATTENDANCE' | 'SYSTEM' | 'ALERT';
  title: string;
  description: string;
  time: string;
  read: boolean;
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  size: number;
  type: string;
}

export interface Course {
  id: string;
  name: string;
  code: string;
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  subject: string; // Kept for compatibility
  course?: Course; // New structured course object
  teacherId: string;
  teacherName: string;
  dueDate: string;
  totalMarks: number; // Kept for compatibility
  max_marks?: number; // For the specific JSON shape requested
  files: Attachment[];
  
  // Stats
  totalStudents?: number;
  total_students?: number;
  submissionsCount?: number;
  submissions_count?: number;
  gradedCount?: number;
  graded_count?: number;

  // Student view status (computed)
  status?: 'PENDING' | 'SUBMITTED' | 'LATE' | 'OVERDUE' | 'GRADED';
  obtainedMarks?: number;
  feedback?: string;
}

export interface Submission {
  id: string;
  assignmentId: string; // Mapped from assignment_id
  assignment_id?: string; 
  studentId: string; // Mapped from student_usn
  student_usn?: string;
  files: Attachment[];
  comment?: string;
  submittedAt: string; // Mapped from submitted_at
  submitted_at?: string;
  grade?: number | null;
  feedback?: string | null;
  status: 'SUBMITTED' | 'GRADED';
}

// Updated Exam Interface
export interface Exam {
  id: string;
  subject: string;
  subjectCode?: string;
  teacherId?: string;
  title?: string; // e.g., "Module 1 Assessment"
  date: string;
  startTime?: string;
  endTime?: string;
  time: string; // Keep for compatibility "10:00 AM"
  room: string;
  type: 'CIE1' | 'CIE2' | 'SEE' | 'LAB' | 'INTERNAL';
  durationMinutes: number;
  totalMarks?: number;
  instructions?: string;
  status?: 'DRAFT' | 'PUBLISHED' | 'CLOSED';
  questionsUrl?: string;
  
  // Grading stats
  submissionsCount?: number;
}

export interface ExamSubmission {
  id: string;
  examId: string;
  studentId: string;
  studentName: string;
  studentUsn: string;
  submissionUrl?: string; // Link to scanned answer script
  submittedAt: string;
  marksObtained?: number;
  feedback?: string;
  status: 'SUBMITTED' | 'CHECKED';
}

export interface Event {
  id: string;
  title: string;
  date: string; // start date/time
  startTime?: string; 
  description: string;
  organizer: string;
  type: 'ACADEMIC' | 'CULTURAL' | 'SPORTS' | 'WORKSHOP' | 'SEMINAR' | 'COMPETITION' | 'WEBINAR';
  location: string;
  rsvpStatus?: 'ATTENDING' | 'NOT_ATTENDING' | 'MAYBE' | 'NONE';
  targetGroup?: string;
  createdByRole?: 'ADMIN' | 'TEACHER';
  createdById?: string;
}

export interface Report {
  id: string;
  senderId: string;
  senderRole: 'TEACHER' | 'ADMIN';
  recipientType: 'STUDENT' | 'TEACHER';
  recipientId: string; // USN or TeacherID
  recipientName?: string; // For display
  title: string;
  message: string;
  attachmentUrl?: string;
  createdAt: string;
}

export interface TimetableEntry {
  id: string;
  day: string;
  time: string;
  subject: string;
  room: string;
  type: 'THEORY' | 'LAB';
}

export interface SubjectPerformance {
  subjectCode: string;
  subjectName: string;
  attendance: {
    attended: number;
    total: number;
    percentage: number;
  };
  marks: {
    cie1?: number; // Max 50
    cie2?: number; // Max 50
    assignment?: number; // Max 10
    see?: number; // Max 100
    total?: number;
  };
  credits: number;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
  type: 'INFO' | 'WARNING' | 'SUCCESS' | 'DANGER';
  category: 'ACADEMIC' | 'ATTENDANCE' | 'GENERAL';
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorName: string;
  role: Role;
  action: string;
  target: string;
  timestamp: string;
  
  // Detailed Audit Fields
  entityType?: 'STUDENT_MARK' | 'TEACHER_METRIC' | 'ATTENDANCE' | 'USER_PROFILE' | 'NOTIFICATION';
  entityId?: string;
  field?: string;
  oldValue?: string | number;
  newValue?: string | number;
  reason?: string;
}

// --- NEW TYPES FOR DETAILED MARKS ENTRY ---
export interface MarksRecord {
  id: string;
  studentId: string;
  studentName: string;
  studentUsn: string;
  subjectCode: string;
  semester: number;
  cie1?: number; // Max 50
  cie2?: number; // Max 50
  labInternal?: number; // Max 25
  labExternal?: number; // Max 50
  see?: number; // Max 100
  status: 'SAVED' | 'PENDING' | 'LOCKED';
  lastUpdated?: string;
  updatedBy?: string;
}

export interface MarksHistory {
  id: string;
  marksRecordId: string;
  field: string;
  oldValue: string | number;
  newValue: string | number;
  updatedBy: string;
  timestamp: string;
}

export interface AdminSettings {
    // Placeholder if needed
}

// --- ATTENDANCE TYPES ---
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED' | 'REMOTE';
export type AttendanceMethod = 'MANUAL' | 'CAMERA';

export interface AttendanceRecord {
  studentId: string;
  status: AttendanceStatus;
  confidence?: number; // 0-1 for camera match
  remarks?: string;
  timestamp?: string; // Added timestamp for record keeping
}

export interface AttendanceSession {
  id: string;
  teacherId: string;
  subjectCode: string;
  section: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  method: AttendanceMethod;
  records: AttendanceRecord[];
  totalPresent: number;
  totalAbsent: number;
  createdAt: string;
  updatedAt: string;
  auditLog?: AttendanceAudit[];
}

export interface AttendanceAudit {
  id: string;
  sessionId: string;
  action: 'CREATED' | 'UPDATED' | 'LOCKED';
  changedBy: string;
  timestamp: string;
  details: string;
}

// --- INDIVIDUAL PERFORMANCE PROFILE TYPES ---

export interface AssessmentItem {
  id: string;
  subject: string;
  subjectCode: string;
  type: 'CIE1' | 'CIE2' | 'ASSIGNMENT' | 'LAB_INTERNAL' | 'SEE';
  date: string;
  score: number;
  maxScore: number;
  weightage: number; // e.g. 20%
  grade: string;
  status: 'PUBLISHED' | 'PENDING';
  updatedAt: string;
  updatedBy: string;
}

export interface StudentPerformanceProfile {
  student: Student;
  kpi: {
    avgScore: number;
    attendancePercentage: number;
    rank: number;
    totalStudents: number;
    creditsEarned: number;
  };
  assessments: AssessmentItem[];
  attendanceTrend: { date: string; present: boolean }[]; // Last 30 days
  subjectAverages: { subject: string; studentAvg: number; classAvg: number }[];
}

export interface TeacherMetric {
  id: string;
  metricType: 'STUDENT_PASS_RATE' | 'FEEDBACK_SCORE' | 'SYLLABUS_COMPLETION' | 'RESEARCH_PUBLICATION';
  value: number; // e.g. 85 (percent) or 4.5 (rating)
  max: number;
  date: string;
  comments: string;
}

export interface TeacherPerformanceProfile {
  teacher: Teacher;
  kpi: {
    avgStudentImprovement: number; // +% from previous sem
    avgFeedbackScore: number; // out of 5
    avgPassPercentage: number; // across all subjects
    classesTaught: number;
  };
  metrics: TeacherMetric[];
  feedbackTrend: { month: string; score: number }[];
  comparativeStats: { category: string; teacherScore: number; deptAvg: number }[];
}

// --- NOTIFICATION & WARNING CENTER TYPES ---

export interface NotificationLog {
  id: string;
  recipientId: string;
  recipientName: string;
  recipientRole: 'STUDENT' | 'PARENT' | 'TEACHER';
  channel: 'EMAIL' | 'SMS' | 'APP_NOTIFICATION';
  type: 'ATTENDANCE_WARNING' | 'GENERAL_NOTICE' | 'PERFORMANCE_ALERT';
  message: string;
  status: 'SENT' | 'FAILED' | 'QUEUED' | 'RETRACTED';
  sentAt: string;
  sentBy: string;
}

export interface WarningTemplate {
  id: string;
  name: string;
  subject: string;
  body: string; // Supports fields like {StudentName}, {AttendancePercent}
  category: 'ATTENDANCE' | 'PERFORMANCE';
}

export interface AttendanceDetectionResult {
  student: Student;
  attendancePercent: number;
  daysPresent: number;
  daysTotal: number;
  lastAbsence: string;
}

