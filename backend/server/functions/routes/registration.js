const express = require('express');
const { getFirestore } = require('firebase-admin/firestore');
const { getAuth } = require('firebase-admin/auth');

const router = express.Router();

// Initialize Firebase Admin if not already done
let db;
let auth;

try {
  const admin = require('firebase-admin');
  if (!admin.apps.length) {
    admin.initializeApp();
  }
  db = getFirestore();
  auth = getAuth();
} catch (error) {
  console.error('Firebase Admin initialization failed:', error);
}

// Get registration count
router.get('/count', async (req, res) => {
  try {
    if (!db) {
      return res.status(500).json({ error: 'Firebase not initialized' });
    }

    const counterDoc = await db.collection('counters').doc('earlyBirds').get();
    if (counterDoc.exists) {
      res.json({ count: counterDoc.data().count || 0 });
    } else {
      // Initialize if not present
      await db.collection('counters').doc('earlyBirds').set({ count: 0 });
      res.json({ count: 0 });
    }
  } catch (error) {
    console.error('Error fetching registration count:', error);
    res.status(500).json({ error: 'Failed to fetch count' });
  }
});

// Register new user
router.post('/register', async (req, res) => {
  try {
    if (!db || !auth) {
      return res.status(500).json({ error: 'Firebase not initialized' });
    }

    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Create user in Firebase Auth
    const userRecord = await auth.createUser({
      email,
      password,
      displayName: fullName
    });

    // Get current registration count
    const counterDoc = await db.collection('counters').doc('earlyBirds').get();
    const currentCount = counterDoc.exists ? counterDoc.data().count || 0 : 0;
    const newCount = currentCount + 1;

    // Create user document in Firestore
    await db.collection('users').doc(userRecord.uid).set({
      fullName,
      email,
      createdAt: new Date(),
      isMaintenanceSignup: true,
      registrationNumber: newCount
    });

    // Increment global early bird count
    await db.collection('counters').doc('earlyBirds').set({ count: newCount });

    res.json({
      success: true,
      user: {
        uid: userRecord.uid,
        email: userRecord.email,
        displayName: userRecord.displayName
      },
      registrationNumber: newCount
    });

  } catch (error) {
    console.error('Registration error:', error);
    
    if (error.code === 'auth/email-already-exists') {
      res.status(400).json({ error: 'Email already registered' });
    } else if (error.code === 'auth/invalid-email') {
      res.status(400).json({ error: 'Invalid email address' });
    } else if (error.code === 'auth/weak-password') {
      res.status(400).json({ error: 'Password is too weak' });
    } else {
      res.status(500).json({ error: 'Registration failed' });
    }
  }
});

module.exports = router;
