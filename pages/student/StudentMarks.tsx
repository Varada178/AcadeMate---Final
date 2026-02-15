
import React, { useState, useMemo } from 'react';
import { Layout } from '../../components/Layout';
import { Card, Badge, Button } from '../../components/UIComponents';
import { Download, ChevronLeft, Award, FileText, CheckCircle, GraduationCap, FlaskConical } from 'lucide-react';

// --- Mock Data for All Semesters ---
const MOCK_SEMESTER_DATA: Record<number, any[]> = {
  1: [
    { code: '21MAT11', subject: 'Engineering Mathematics-I', cie: 45, assign: 9, lab: null, see: 88, max: 100 },
    { code: '21PHY12', subject: 'Engineering Physics', cie: 42, assign: 10, lab: null, see: 76, max: 100 },
    { code: '21ELE13', subject: 'Basic Electrical Engineering', cie: 38, assign: 8, lab: null, see: 65, max: 100 },
    { code: '21CIV14', subject: 'Elements of Civil Engineering', cie: 48, assign: 10, lab: null, see: 92, max: 100 },
    { code: '21PHYL16', subject: 'Engineering Physics Lab', cie: 23, assign: 5, lab: 24, see: 48, max: 100 },
  ],
  2: [
    { code: '21MAT21', subject: 'Engineering Mathematics-II', cie: 40, assign: 8, lab: null, see: 70, max: 100 },
    { code: '21CHE22', subject: 'Engineering Chemistry', cie: 44, assign: 9, lab: null, see: 82, max: 100 },
    { code: '21ELN23', subject: 'Basic Electronics', cie: 35, assign: 7, lab: null, see: 60, max: 100 },
    { code: '21ME24', subject: 'Elements of Mechanical Eng', cie: 46, assign: 10, lab: null, see: 88, max: 100 },
    { code: '21CHEL26', subject: 'Engineering Chemistry Lab', cie: 24, assign: 5, lab: 23, see: 49, max: 100 },
  ],
  3: [
    { code: '21MAT31', subject: 'Transform Calculus & Linear Algebra', cie: 41, assign: 9, lab: null, see: 75, max: 100 },
    { code: '21CS32', subject: 'Data Structures and Applications', cie: 45, assign: 10, lab: null, see: 85, max: 100 },
    { code: '21CS33', subject: 'Analog and Digital Electronics', cie: 39, assign: 8, lab: null, see: 68, max: 100 },
    { code: '21CS34', subject: 'Computer Organization', cie: 43, assign: 9, lab: null, see: 79, max: 100 },
    { code: '21CSL35', subject: 'DS Lab', cie: 22, assign: 5, lab: 22, see: 45, max: 100 },
  ],
  4: [
    { code: '21MAT41', subject: 'Graph Theory & Probability', cie: 48, assign: 10, lab: null, see: 90, max: 100 },
    { code: '21CS42', subject: 'Design & Analysis of Algorithms', cie: 36, assign: 8, lab: null, see: 65, max: 100 },
    { code: '21CS43', subject: 'Operating Systems', cie: 40, assign: 9, lab: null, see: 72, max: 100 },
    { code: '21CS44', subject: 'Microcontroller & Embedded Sys', cie: 42, assign: 9, lab: null, see: 78, max: 100 },
    { code: '21CSL45', subject: 'DAA Lab', cie: 23, assign: 5, lab: 24, see: 47, max: 100 },
  ],
  5: [
    { code: '21CS51', subject: 'Artificial Intelligence', cie: 45, assign: 10, lab: null, see: 88, max: 100 },
    { code: '21CS52', subject: 'Database Management Systems', cie: 48, assign: 10, lab: null, see: 92, max: 100 },
    { code: '21CS53', subject: 'Computer Networks', cie: 38, assign: 8, lab: null, see: 70, max: 100 },
    { code: '21CS54', subject: 'Automata Theory', cie: 35, assign: 7, lab: null, see: 60, max: 100 },
    { code: '21CSL55', subject: 'DBMS Lab', cie: 24, assign: 5, lab: 23, see: 48, max: 100 },
    { code: '21CSL56', subject: 'Python Lab', cie: 25, assign: 5, lab: 25, see: 50, max: 100 },
  ],
  6: [
    { code: '21CS61', subject: 'System Software & Compilers', cie: 40, assign: 9, lab: null, see: 76, max: 100 },
    { code: '21CS62', subject: 'Computer Graphics', cie: 44, assign: 9, lab: null, see: 84, max: 100 },
    { code: '21CS63', subject: 'Web Technology', cie: 46, assign: 10, lab: null, see: 89, max: 100 },
    { code: '21CS64', subject: 'Professional Elective - 1', cie: 42, assign: 9, lab: null, see: 78, max: 100 },
    { code: '21CSL66', subject: 'Web Tech Lab', cie: 23, assign: 5, lab: 22, see: 46, max: 100 },
  ],
  7: [
    { code: '21CS71', subject: 'Machine Learning', cie: 0, assign: 0, lab: null, see: 0, max: 100 },
    { code: '21CS72', subject: 'Big Data Analytics', cie: 0, assign: 0, lab: null, see: 0, max: 100 },
    { code: '21CS73', subject: 'Professional Elective - 2', cie: 0, assign: 0, lab: null, see: 0, max: 100 },
    { code: '21CSL74', subject: 'Machine Learning Lab', cie: 0, assign: 0, lab: 0, see: 0, max: 100 },
    { code: '21CSP75', subject: 'Project Work Phase 1', cie: 0, assign: 0, lab: null, see: 0, max: 100 },
  ],
  8: [
    { code: '21CS81', subject: 'Internet of Things', cie: 0, assign: 0, lab: null, see: 0, max: 100 },
    { code: '21CSP82', subject: 'Project Work Phase 2', cie: 0, assign: 0, lab: null, see: 0, max: 100 },
    { code: '21CSI83', subject: 'Technical Seminar', cie: 0, assign: 0, lab: null, see: 0, max: 100 },
  ]
};

const getGrade = (percentage: number) => {
  if (percentage === 0) return '-';
  if (percentage >= 90) return 'S+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B';
  if (percentage >= 60) return 'C';
  if (percentage >= 50) return 'D';
  return 'F';
};

const getGradeColor = (grade: string) => {
  if (grade === '-') return 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400';
  if (grade === 'S+' || grade === 'A') return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
  if (grade === 'B' || grade === 'C') return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
  if (grade === 'D') return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400';
  return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
};

export const StudentMarks = () => {
  const [selectedSemester, setSelectedSemester] = useState<number | null>(null);

  // --- Render: Semester Selection Grid ---
  const renderSemesterSelection = () => (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center mb-10">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Academic Performance</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-2">Please select a semester to view detailed results.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
          <button
            key={sem}
            onClick={() => setSelectedSemester(sem)}
            className="group relative p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <GraduationCap size={64} className="text-blue-600 dark:text-blue-400" />
            </div>
            <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Semester</span>
            <span className="block text-4xl font-black text-slate-800 dark:text-slate-100 mb-2 group-hover:text-blue-600 transition-colors">{sem}</span>
            <div className="flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all">
              View Results <ChevronLeft className="rotate-180" size={12} />
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  // --- Render: Result Cards ---
  const renderResults = () => {
    const subjects = MOCK_SEMESTER_DATA[selectedSemester!] || [];
    
    // Calculate SGPA (Mock logic for display)
    const totalMarks = subjects.reduce((acc, sub) => acc + (sub.see ? (sub.cie + sub.assign + (sub.lab || 0) + (sub.see/2)) : 0), 0);
    const totalMax = subjects.length * 100;
    const percentage = totalMax > 0 ? (totalMarks / totalMax) * 100 : 0;

    return (
      <div className="animate-in fade-in slide-in-from-right-4 duration-500">
        {/* Header with Back Button */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSelectedSemester(null)}
              className="p-2 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
            >
              <ChevronLeft size={24} />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Semester {selectedSemester} Results</h1>
              <p className="text-slate-500 text-sm">
                Detailed breakdown of marks and grades.
              </p>
            </div>
          </div>
          
          {subjects.length > 0 && percentage > 0 && (
             <div className="flex items-center gap-3 px-4 py-2 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800 rounded-xl">
                <Award className="text-emerald-600" size={24} />
                <div>
                    <p className="text-[10px] font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-wider">SGPA (Est)</p>
                    <p className="text-xl font-black text-emerald-700 dark:text-emerald-300">{(percentage / 10 + 0.75).toFixed(2)}</p>
                </div>
             </div>
          )}
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
          {subjects.map((sub, idx) => {
            // Calculate Totals
            // Logic: Total = CIE + Assignment + Lab + (SEE/2 usually, but simplified here to strictly follow prompt structure)
            // Prompt says: CIE, Assig, Lab, Total Marks, Out of 100.
            // Let's assume the 'see' in mock data is scaled to 100, but weightage makes final 100.
            // Simplified: Total = CIE + Assign + (Lab||0) + (SEE/2)
            // Note: For valid academics, this logic varies. I will stick to a display logic.
            
            const finalTotal = sub.see 
                ? Math.round(sub.cie + sub.assign + (sub.lab || 0) + (sub.see * 0.5)) // Assuming SEE is out of 100 scaled down to 50
                : 0; 
                
            const displayPercentage = sub.see ? ((finalTotal / sub.max) * 100).toFixed(1) : '0.0';
            const grade = getGrade(Number(displayPercentage));

            return (
              <Card key={idx} className="border-t-4 border-t-blue-500 flex flex-col">
                <div className="flex justify-between items-start mb-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-slate-100 text-lg leading-tight">{sub.subject}</h3>
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded mt-1 inline-block">
                      {sub.code}
                    </span>
                  </div>
                  <div className={`px-2.5 py-1 rounded-lg text-sm font-bold ${getGradeColor(grade)}`}>
                    {grade}
                  </div>
                </div>

                <div className="flex-1 space-y-3 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 dark:text-slate-400">CIE Marks</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{sub.cie || '-'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 dark:text-slate-400">Assignments</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{sub.assign || '-'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                       {sub.lab !== null && <FlaskConical size={12} />} Lab Internals
                    </span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{sub.lab !== null ? sub.lab : 'NA'}</span>
                  </div>
                  
                  <div className="border-t border-slate-100 dark:border-slate-800 my-2 pt-2"></div>
                  
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-600 dark:text-slate-400">Total Marks</span>
                    <span className="font-bold text-slate-800 dark:text-slate-100 text-base">
                      {finalTotal} <span className="text-slate-400 text-xs font-normal">/ {sub.max}</span>
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 dark:text-slate-400">Percentage</span>
                    <span className="font-bold text-blue-600 dark:text-blue-400">{displayPercentage}%</span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-center">
                  <button className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline uppercase tracking-wider transition-all">
                    [ SEE RESULTS ]
                  </button>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="flex justify-center">
          <Button className="shadow-lg shadow-blue-500/20 px-8">
            <Download size={18} className="mr-2" /> Download Report
          </Button>
        </div>
      </div>
    );
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto min-h-[80vh]">
        {!selectedSemester ? renderSemesterSelection() : renderResults()}
      </div>
    </Layout>
  );
};
