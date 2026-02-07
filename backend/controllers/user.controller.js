const { getDb } = require('../config/database');

// Get current user
async function getMe(req, res) {
  const { _id, ...user } = req.user;
  res.json(user);
}

// Update current user
async function updateMe(req, res) {
  try {
    const updates = req.body;
    const allowedFields = ['name', 'phone', 'address', 'picture'];
    const updateData = {};

    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        updateData[field] = updates[field];
      }
    }

    const db = getDb();
    await db.collection('users').updateOne(
      { user_id: req.user.user_id },
      { $set: updateData }
    );

    const updatedUser = await db.collection('users').findOne(
      { user_id: req.user.user_id },
      { projection: { _id: 0 } }
    );

    res.json(updatedUser);
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ detail: 'Failed to update user' });
  }
}

module.exports = {
  getMe,
  updateMe
};
