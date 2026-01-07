/**
 * Firestore Database Helper
 * Provides CRUD operations and real-time listeners for Firestore
 */

import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { app } from "./config";

const db = getFirestore(app);

/**
 * Collection names
 */
export const COLLECTIONS = {
  USERS: "users",
  INTERVIEWS: "interviews",
  REPORTS: "reports",
  FEEDBACK: "feedback",
};

/**
 * Create a new document with auto-generated ID
 */
export const createDocument = async (collectionName, data) => {
  try {
    const docRef = await addDoc(collection(db, collectionName), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id: docRef.id, error: null };
  } catch (error) {
    return { id: null, error: error.message };
  }
};

/**
 * Create or update a document with a specific ID
 */
export const setDocument = async (
  collectionName,
  docId,
  data,
  merge = true
) => {
  try {
    await setDoc(
      doc(db, collectionName, docId),
      {
        ...data,
        updatedAt: serverTimestamp(),
      },
      { merge }
    );
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
};

/**
 * Get a single document by ID
 */
export const getDocument = async (collectionName, docId) => {
  try {
    const docSnap = await getDoc(doc(db, collectionName, docId));
    if (docSnap.exists()) {
      return { data: { id: docSnap.id, ...docSnap.data() }, error: null };
    } else {
      return { data: null, error: "Document not found" };
    }
  } catch (error) {
    return { data: null, error: error.message };
  }
};

/**
 * Get all documents from a collection
 */
export const getDocuments = async (collectionName, queryConstraints = []) => {
  try {
    const q = query(collection(db, collectionName), ...queryConstraints);
    const querySnapshot = await getDocs(q);
    const documents = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    return { data: documents, error: null };
  } catch (error) {
    return { data: null, error: error.message };
  }
};

/**
 * Update a document
 */
export const updateDocument = async (collectionName, docId, data) => {
  try {
    await updateDoc(doc(db, collectionName, docId), {
      ...data,
      updatedAt: serverTimestamp(),
    });
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
};

/**
 * Delete a document
 */
export const deleteDocument = async (collectionName, docId) => {
  try {
    await deleteDoc(doc(db, collectionName, docId));
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
};

/**
 * Listen to real-time updates on a document
 */
export const listenToDocument = (collectionName, docId, callback) => {
  return onSnapshot(doc(db, collectionName, docId), (docSnap) => {
    if (docSnap.exists()) {
      callback({ id: docSnap.id, ...docSnap.data() });
    } else {
      callback(null);
    }
  });
};

/**
 * Listen to real-time updates on a collection
 */
export const listenToCollection = (
  collectionName,
  queryConstraints = [],
  callback
) => {
  const q = query(collection(db, collectionName), ...queryConstraints);
  return onSnapshot(q, (querySnapshot) => {
    const documents = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    callback(documents);
  });
};

/**
 * Query helpers
 */
export { where, orderBy, limit };

export { db };
