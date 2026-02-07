const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../config/database');

// Get user's maintenance requests
async function getMyMaintenance(req, res) {
  try {
    const db = getDb();
    const requests = await db.collection('maintenance_requests')
      .find({ user_id: req.user.user_id })
      .sort({ created_at: -1 })
      .toArray();
    res.json(requests.map(r => ({ ...r, _id: undefined })));
  } catch (error) {
    res.status(500).json({ detail: 'Failed to fetch maintenance requests' });
  }
}

// Create maintenance request
async function createMaintenance(req, res) {
  try {
    const { request_type, description, urgency } = req.body;

    const newRequest = {
      request_id: `maint_${uuidv4().replace(/-/g, '').substring(0, 12)}`,
      user_id: req.user.user_id,
      request_type,
      description,
      urgency: urgency || 'normal',
      status: 'pending',
      assigned_to: null,
      notes: null,
      created_at: new Date(),
      updated_at: new Date()
    };

    const db = getDb();
    await db.collection('maintenance_requests').insertOne(newRequest);
    res.status(201).json({ ...newRequest, _id: undefined });
  } catch (error) {
    res.status(500).json({ detail: 'Failed to create maintenance request' });
  }
}

module.exports = {
  getMyMaintenance,
  createMaintenance
};
