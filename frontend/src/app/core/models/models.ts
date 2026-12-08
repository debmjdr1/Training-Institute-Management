// Shared TypeScript models mirroring the backend DTOs.

export type BatchMode = 'ONLINE' | 'OFFLINE' | 'HYBRID';
export type BatchStatus = 'PLANNED' | 'RUNNING' | 'COMPLETED' | 'CANCELLED';
export type StudentStatus = 'ACTIVE' | 'INACTIVE';
export type EnrolmentStatus = 'ENROLLED' | 'WAITLISTED' | 'COMPLETED' | 'WITHDRAWN';

export const BATCH_MODES: BatchMode[] = ['ONLINE', 'OFFLINE', 'HYBRID'];
export const BATCH_STATUSES: BatchStatus[] = ['PLANNED', 'RUNNING', 'COMPLETED', 'CANCELLED'];
export const STUDENT_STATUSES: StudentStatus[] = ['ACTIVE', 'INACTIVE'];

export interface Course {
  courseId?: number;
  courseCode: string;
  title: string;
  category?: string;
  durationHours: number;
  fee: number;
  description?: string;
  active?: boolean;
}

export interface Trainer {
  trainerId?: number;
  trainerCode: string;
  fullName: string;
  email: string;
  phone?: string;
  expertise?: string;
  active?: boolean;
}

export interface Student {
  studentId?: number;
  studentCode: string;
  fullName: string;
  email: string;
  phone?: string;
  qualification?: string;
  registrationDate: string;
  status?: StudentStatus;
}

export interface Batch {
  batchId?: number;
  batchCode: string;
  courseId: number;
  courseTitle?: string;
  trainerId: number;
  trainerName?: string;
  startDate: string;
  endDate: string;
  mode: BatchMode;
  capacity: number;
  status?: BatchStatus;
  venueAddress?: string;
}

export interface Enrolment {
  enrolmentId?: number;
  studentId: number;
  studentName?: string;
  studentCode?: string;
  batchId: number;
  batchCode?: string;
  courseTitle?: string;
  enrolmentDate?: string;
  status?: EnrolmentStatus;
  attendancePercentage?: number;
  remarks?: string;
}

export interface EnrolmentRequest {
  studentId: number;
  batchId: number;
  waitlistIfFull?: boolean;
}

export interface AttendanceRequest {
  attendancePercentage: number;
  remarks?: string;
}

export interface BatchSummary {
  batchId: number;
  batchCode: string;
  courseTitle: string;
  trainerName: string;
  capacity: number;
  enrolledCount: number;
  waitlistedCount: number;
  seatsLeft: number;
  averageAttendance: number;
}

export interface Dashboard {
  totalCourses: number;
  activeCourses: number;
  totalTrainers: number;
  totalStudents: number;
  totalBatches: number;
  runningBatches: number;
  plannedBatches: number;
  totalEnrolments: number;
  activeEnrolments: number;
  upcomingBatches: Batch[];
}

// Shape of the JSON error returned by the backend.
export interface ApiError {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  fieldErrors?: { [field: string]: string };
}
