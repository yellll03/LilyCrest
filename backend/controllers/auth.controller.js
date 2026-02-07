const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../config/database');
const { verifyFirebaseIdToken, verifyTenantInFirebase, admin } = require('../config/firebase');

// Firebase Google Sign-In
async function googleSignIn(req, res) {
  try {
    const { idToken } = req.body;
    if (!idToken) {
      return res.status(400).json({ detail: 'Firebase ID token is required' });
    }

    let decodedToken;
    try {
      decodedToken = await verifyFirebaseIdToken(idToken);
    } catch (error) {
      return res.status(401).json({ detail: 'Invalid Firebase ID token' });
    }

    const userEmail = decodedToken.email;
    const firebaseUid = decodedToken.uid;

    const db = getDb();
    let userId = `user_${uuidv4().replace(/-/g, '').substring(0, 12)}`;
    const sessionToken = `session_${uuidv4().replace(/-/g, '')}`;

    const existingUser = await db.collection('users').findOne({ email: userEmail });

    if (existingUser) {
      userId = existingUser.user_id;
      await db.collection('users').updateOne(
        { user_id: userId },
        { $set: {
          name: decodedToken.name || existingUser.name,
          picture: decodedToken.picture || existingUser.picture,
          firebase_uid: firebaseUid,
          last_login: new Date()
        }}
      );
    } else {
      const newUser = {
        user_id: userId,
        email: userEmail,
        name: decodedToken.name || userEmail.split('@')[0],
        picture: decodedToken.picture || null,
        phone: decodedToken.phoneNumber || null,
        role: 'resident',
        firebase_uid: firebaseUid,
        created_at: new Date(),
        last_login: new Date()
      };
      await db.collection('users').insertOne(newUser);
    }

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await db.collection('user_sessions').deleteMany({ user_id: userId });
    await db.collection('user_sessions').insertOne({
      user_id: userId,
      session_token: sessionToken,
      expires_at: expiresAt,
      created_at: new Date()
    });

    res.cookie('session_token', sessionToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    const user = await db.collection('users').findOne({ user_id: userId }, { projection: { _id: 0 } });
    res.json({ user, session_token: sessionToken });
  } catch (error) {
    console.error('Google auth error:', error);
    res.status(500).json({ detail: 'Authentication service error' });
  }
}

// Email/Password Login via Firebase
async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ detail: 'Email and password are required' });
    }

    const tenantData = await verifyTenantInFirebase(email);
    if (!tenantData) {
      return res.status(403).json({
        detail: 'Access denied. Your account is not registered as an active tenant. Please contact the dormitory administrator.'
      });
    }

    const firebaseApiKey = process.env.FIREBASE_API_KEY;
    if (firebaseApiKey) {
      try {
        await axios.post(
          `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${firebaseApiKey}`,
          { email, password, returnSecureToken: true }
        );
      } catch (firebaseError) {
        const errorMessage = firebaseError.response?.data?.error?.message || 'INVALID_CREDENTIALS';
        if (errorMessage.includes('INVALID_PASSWORD') || errorMessage.includes('INVALID_LOGIN_CREDENTIALS')) {
          return res.status(401).json({ detail: 'Invalid email or password' });
        } else if (errorMessage.includes('EMAIL_NOT_FOUND')) {
          return res.status(401).json({ detail: 'Invalid email or password' });
        } else if (errorMessage.includes('USER_DISABLED')) {
          return res.status(403).json({ detail: 'This account has been disabled' });
        } else if (errorMessage.includes('TOO_MANY_ATTEMPTS')) {
          return res.status(429).json({ detail: 'Too many failed attempts. Please try again later.' });
        } else {
          return res.status(401).json({ detail: 'Invalid email or password' });
        }
      }
    }

    const db = getDb();
    let userId = `user_${uuidv4().replace(/-/g, '').substring(0, 12)}`;
    const sessionToken = `session_${uuidv4().replace(/-/g, '')}`;
    const existingUser = await db.collection('users').findOne({ email });

    if (existingUser) {
      userId = existingUser.user_id;
      await db.collection('users').updateOne(
        { user_id: userId },
        { $set: { firebase_uid: tenantData.firebase_id, last_login: new Date() }}
      );
    } else {
      const newUser = {
        user_id: userId,
        email,
        name: tenantData.name || email.split('@')[0],
        phone: tenantData.phone || null,
        picture: tenantData.picture || null,
        role: 'resident',
        firebase_uid: tenantData.firebase_id,
        created_at: new Date(),
        last_login: new Date()
      };
      await db.collection('users').insertOne(newUser);
    }

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await db.collection('user_sessions').deleteMany({ user_id: userId });
    await db.collection('user_sessions').insertOne({
      user_id: userId,
      session_token: sessionToken,
      expires_at: expiresAt,
      created_at: new Date()
    });

    res.cookie('session_token', sessionToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    const user = await db.collection('users').findOne({ user_id: userId }, { projection: { _id: 0 } });
    res.json({ user, session_token: sessionToken });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ detail: 'Authentication service error' });
  }
}

// Get current user
async function getMe(req, res) {
  const { _id, ...user } = req.user;
  res.json(user);
}

// Logout
async function logout(req, res) {
  try {
    const db = getDb();
    await db.collection('user_sessions').deleteMany({ user_id: req.user.user_id });
    res.clearCookie('session_token');
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ detail: 'Logout failed' });
  }
}

// Change Password
async function changePassword(req, res) {
  try {
    const { current_password, new_password } = req.body;
    const userEmail = req.user.email;

    if (!current_password || !new_password) {
      return res.status(400).json({ detail: 'Current password and new password are required' });
    }
    if (new_password.length < 8) {
      return res.status(400).json({ detail: 'New password must be at least 8 characters' });
    }

    const firebaseApiKey = process.env.FIREBASE_API_KEY;
    try {
      await axios.post(
        `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${firebaseApiKey}`,
        { email: userEmail, password: current_password, returnSecureToken: false }
      );
    } catch (error) {
      return res.status(401).json({ detail: 'Current password is incorrect' });
    }

    await admin.auth().updateUser(req.user.firebase_uid, { password: new_password });
    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ detail: 'Failed to change password. Please try again.' });
  }
}

// Forgot Password
async function forgotPassword(req, res) {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ detail: 'Email is required' });
    }

    const tenantData = await verifyTenantInFirebase(email);
    if (!tenantData) {
      return res.json({ message: 'If your email is registered, you will receive a password reset link.' });
    }

    const firebaseApiKey = process.env.FIREBASE_API_KEY;
    if (firebaseApiKey) {
      await axios.post(
        `https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${firebaseApiKey}`,
        { requestType: 'PASSWORD_RESET', email }
      );
    }

    res.json({ message: 'If your email is registered, you will receive a password reset link.' });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.json({ message: 'If your email is registered, you will receive a password reset link.' });
  }
}

module.exports = {
  googleSignIn,
  login,
  getMe,
  logout,
  changePassword,
  forgotPassword
};
