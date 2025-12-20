const admin = require('firebase-admin');
async function  firebaseAuth (req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ success: false, error: 'Authentication required. Please provide a valid token.' });
        }   
        const token = authHeader.split('Bearer ')[1];
        const decodedToken = await admin.auth().verifyIdToken(token);
        req.user={
            uid: decodedToken.uid,
            email: decodedToken.email,
        };
       next();
  } catch (error) {
    console.error('Auth error:', error.message);
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

module.exports = firebaseAuth;