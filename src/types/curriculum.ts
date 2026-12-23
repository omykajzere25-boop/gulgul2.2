export interface LessonItem {
  t: string;  // title
  g: string;  // goal
  th: string; // short theory summary
  tm: string; // key term|definition
  q: string;  // quick question
  a: string[];
  c: number;
  e: string;  // summary points separated by |
  lc: string; // full lecture content
}

export interface TaskBank {
  t: [string, string[], number][]; // multiple choice: [question, options, correctIdx]
  m: [string, string][];           // term matching: [term, definition]
  f: [string, number][];           // true/false: [statement, 1|0]
  g: [string, string][];           // fill in blank: [prompt with ___, answer]
  e: [string, string][];           // error spotting: [wrong sentence, correct sentence]
}

export interface CurriculumData {
  SEC: [string, string][];
  CNT: number[];
  L: LessonItem[];
  EX: Record<string, string>;
  TK: TaskBank[];
}

export type UserRole = 's' | 't';

export interface UserSession {
  id: string;
  name: string;
  group?: string;
  role: UserRole;
  email?: string;
  photoURL?: string;
}

export type WorkCategory = 'selftest' | 'task' | 'case' | 'lab' | 'creative' | 'diagnostic';

export interface WorkAnswerItem {
  q: string;
  a: string;
  c?: string;
  ok?: boolean;
  xp?: number;
}

export interface StudentWorkRecord {
  id: string;
  lessonIndex: number;
  lessonCode: string;
  lessonTitle: string;
  workKey: string;
  workType: WorkCategory;
  workTitle: string;
  summaryAnswer: string;
  items: WorkAnswerItem[];
  score: number;
  earnedXp: number;
  autoGrade: number;
  teacherScore?: number;
  teacherGrade?: number;
  teacherComment?: string;
  gradedBy?: string;
  gradedByName?: string;
  gradedAt?: number;
  submittedAt: number;
  status: 'submitted' | 'graded';
}

export interface UserProgress {
  done: Record<number, number>;
  ans: Record<string, number>;
  pts: number;
  cr: Record<number, string>;
  st: Record<number, number>;
  works?: Record<string, StudentWorkRecord>;
}

export interface WorkSubmitPayload {
  lessonIndex: number;
  workKey: string;
  workType: WorkCategory;
  workTitle: string;
  summaryAnswer: string;
  items: WorkAnswerItem[];
  score: number;
  earnedXp?: number;
}

export interface FirestoreUserProfile {
  uid: string;
  name: string;
  group: string;
  role: UserRole;
  pts: number;
  doneCount: number;
}

export interface TeacherStudentEntry {
  profile: FirestoreUserProfile;
  progress: UserProgress;
  works: StudentWorkRecord[];
}

export type LessonTab = 'th' | 'lab' | 'tk' | 'sc' | 'sm';

export type AppRoute =
  | { page: 'home' }
  | { page: 'theory'; lessonIndex: number }
  | { page: 'lab'; lessonIndex: number }
  | { page: 'schemes'; lessonIndex: number }
  | { page: 'tests'; lessonIndex: number; mode?: 'diag' | 'lesson' }
  | { page: 'library'; lessonIndex: number }
  | { page: 'guide'; lessonIndex: number }
  | { page: 'teacher' }
  | { page: 'progress' }
  | { page: 'search' }
  | { page: 'l'; lessonIndex: number; tab: LessonTab };
