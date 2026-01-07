/**
 * Firestore Schema and Migration Helpers
 * Defines the Firestore data structure and provides migration utilities
 */

import {
  createDocument,
  setDocument,
  getDocument,
  getDocuments,
  updateDocument,
  deleteDocument,
  where,
  orderBy,
  limit,
  COLLECTIONS,
} from "@/lib/firebase/firestore";

/**
 * Firestore Collections Structure
 *
 * users/
 *   {userId}/
 *     email: string
 *     displayName: string
 *     photoURL: string
 *     createdAt: timestamp
 *     updatedAt: timestamp
 *     credits: number
 *     plan: string
 *
 * interviews/
 *   {interviewId}/
 *     userId: string (ref to users)
 *     company: string
 *     position: string
 *     description: string
 *     questions: array
 *     createdAt: timestamp
 *     updatedAt: timestamp
 *
 * interview_attempts/
 *   {attemptId}/
 *     interviewId: string (ref to interviews)
 *     userId: string (ref to users)
 *     status: string
 *     startedAt: timestamp
 *     completedAt: timestamp
 *     conversations: array
 *
 * reports/
 *   {reportId}/
 *     userId: string (ref to users)
 *     interviewId: string (ref to interviews)
 *     attemptId: string (ref to interview_attempts)
 *     score: number
 *     feedback: string
 *     createdAt: timestamp
 *
 * resumes/
 *   {resumeId}/
 *     userId: string (ref to users)
 *     title: string
 *     content: object
 *     createdAt: timestamp
 *     updatedAt: timestamp
 *
 * jobs/
 *   {jobId}/
 *     userId: string (ref to users)
 *     company: string
 *     position: string
 *     description: string
 *     status: string
 *     createdAt: timestamp
 */

// User operations
export const UserService = {
  async create(userId, data) {
    return await setDocument(COLLECTIONS.USERS, userId, {
      email: data.email,
      displayName: data.displayName || "",
      photoURL: data.photoURL || "",
      credits: data.credits || 0,
      plan: data.plan || "free",
      createdAt: new Date().toISOString(),
    });
  },

  async get(userId) {
    return await getDocument(COLLECTIONS.USERS, userId);
  },

  async update(userId, data) {
    return await updateDocument(COLLECTIONS.USERS, userId, data);
  },

  async getAll() {
    return await getDocuments(COLLECTIONS.USERS);
  },
};

// Interview operations
export const InterviewService = {
  async create(data) {
    return await createDocument(COLLECTIONS.INTERVIEWS, {
      userId: data.userId,
      company: data.company,
      position: data.position,
      description: data.description,
      questions: data.questions || [],
    });
  },

  async get(interviewId) {
    return await getDocument(COLLECTIONS.INTERVIEWS, interviewId);
  },

  async getByUser(userId) {
    return await getDocuments(COLLECTIONS.INTERVIEWS, [
      where("userId", "==", userId),
      orderBy("createdAt", "desc"),
    ]);
  },

  async update(interviewId, data) {
    return await updateDocument(COLLECTIONS.INTERVIEWS, interviewId, data);
  },

  async delete(interviewId) {
    return await deleteDocument(COLLECTIONS.INTERVIEWS, interviewId);
  },
};

// Report operations
export const ReportService = {
  async create(data) {
    return await createDocument(COLLECTIONS.REPORTS, {
      userId: data.userId,
      interviewId: data.interviewId,
      attemptId: data.attemptId,
      score: data.score,
      feedback: data.feedback,
    });
  },

  async get(reportId) {
    return await getDocument(COLLECTIONS.REPORTS, reportId);
  },

  async getByUser(userId) {
    return await getDocuments(COLLECTIONS.REPORTS, [
      where("userId", "==", userId),
      orderBy("createdAt", "desc"),
    ]);
  },
};

// Resume operations
export const ResumeService = {
  async create(data) {
    return await createDocument("resumes", {
      userId: data.userId,
      title: data.title,
      content: data.content,
    });
  },

  async get(resumeId) {
    return await getDocument("resumes", resumeId);
  },

  async getByUser(userId) {
    return await getDocuments("resumes", [
      where("userId", "==", userId),
      orderBy("createdAt", "desc"),
    ]);
  },

  async update(resumeId, data) {
    return await updateDocument("resumes", resumeId, data);
  },

  async delete(resumeId) {
    return await deleteDocument("resumes", resumeId);
  },
};

// Job operations
export const JobService = {
  async create(data) {
    return await createDocument("jobs", {
      userId: data.userId,
      company: data.company,
      position: data.position,
      description: data.description,
      status: data.status || "active",
    });
  },

  async get(jobId) {
    return await getDocument("jobs", jobId);
  },

  async getByUser(userId) {
    return await getDocuments("jobs", [
      where("userId", "==", userId),
      orderBy("createdAt", "desc"),
    ]);
  },

  async update(jobId, data) {
    return await updateDocument("jobs", jobId, data);
  },

  async delete(jobId) {
    return await deleteDocument("jobs", jobId);
  },
};
