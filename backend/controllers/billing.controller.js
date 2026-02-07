const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../config/database');

// Get user's billing
async function getMyBilling(req, res) {
  try {
    const db = getDb();
    const bills = await db.collection('billing')
      .find({ user_id: req.user.user_id })
      .sort({ due_date: -1 })
      .toArray();
    res.json(bills.map(b => ({ ...b, _id: undefined })));
  } catch (error) {
    res.status(500).json({ detail: 'Failed to fetch billing' });
  }
}

// Create billing
async function createBilling(req, res) {
  try {
    const { amount, description, billing_type, due_date } = req.body;

    const newBill = {
      billing_id: `bill_${uuidv4().replace(/-/g, '').substring(0, 12)}`,
      user_id: req.user.user_id,
      amount,
      description,
      billing_type: billing_type || 'rent',
      due_date: new Date(due_date),
      status: 'pending',
      payment_method: null,
      payment_date: null,
      created_at: new Date()
    };

    const db = getDb();
    await db.collection('billing').insertOne(newBill);
    res.status(201).json({ ...newBill, _id: undefined });
  } catch (error) {
    res.status(500).json({ detail: 'Failed to create bill' });
  }
}

module.exports = {
  getMyBilling,
  createBilling
};
