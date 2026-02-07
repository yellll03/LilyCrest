const admin = require('firebase-admin');

let firebaseApp;

// Firebase Admin SDK initialization
function initializeFirebase() {
  try {
    const serviceAccount = require('../firebase-credentials.json');
    firebaseApp = admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    console.log('Firebase Admin SDK initialized successfully');
    return firebaseApp;
  } catch (error) {
    console.error('Firebase initialization error:', error.message);
    return null;
  }
}

// Verify Firebase ID token
async function verifyFirebaseIdToken(idToken) {
  if (!firebaseApp) {
    throw new Error('Firebase not initialized');
  }
  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    return decodedToken;
  } catch (error) {
    console.error('Firebase ID token verification error:', error);
    throw error;
  }
}

// Verify tenant in Firebase
async function verifyTenantInFirebase(email) {
  if (!firebaseApp) {
    console.log('Firebase not initialized, skipping verification');
    return null;
  }
  try {
    const userRecord = await admin.auth().getUserByEmail(email);
    return {
      firebase_id: userRecord.uid,
      email: userRecord.email,
      name: userRecord.displayName || null,
      phone: userRecord.phoneNumber || null,
      picture: userRecord.photoURL || null,
    };
  } catch (error) {
    console.log(`User not found in Firebase Auth: ${email}`);
    return null;
  }
}

// Get Firebase app instance
function getFirebaseApp() {
  return firebaseApp;
}

module.exports = {
  initializeFirebase,
  verifyFirebaseIdToken,
  verifyTenantInFirebase,
  getFirebaseApp,
  admin
};
