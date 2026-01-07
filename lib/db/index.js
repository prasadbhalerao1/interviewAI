/**
 * Database Abstraction Layer - Firestore Only
 * Simplified to use only Firestore since Supabase was removed
 */

import {
  UserService,
  InterviewService,
  ReportService,
  ResumeService,
  JobService,
} from "@/lib/firebase/services";

/**
 * Unified Database API
 * All operations now use Firestore
 */
export const db = {
  users: UserService,
  interviews: InterviewService,
  reports: ReportService,
  resumes: ResumeService,
  jobs: JobService,
};

export default db;
