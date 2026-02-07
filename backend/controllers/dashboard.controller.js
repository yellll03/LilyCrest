const { getDb } = require('../config/database');

// Get dashboard data
async function getDashboard(req, res) {
  try {
    const userId = req.user.user_id;
    const db = getDb();

    const assignment = await db.collection('room_assignments').findOne(
      { user_id: userId, status: 'active' }
    );

    let room = null;
    if (assignment) {
      room = await db.collection('rooms').findOne({ room_id: assignment.room_id });
    }

    const latestBill = await db.collection('billing').findOne(
      { user_id: userId },
      { sort: { due_date: -1 } }
    );

    const activeMaintenanceCount = await db.collection('maintenance_requests').countDocuments({
      user_id: userId,
      status: { $in: ['pending', 'in_progress'] }
    });

    res.json({
      user: { ...req.user, _id: undefined },
      assignment,
      room,
      latest_bill: latestBill,
      active_maintenance_count: activeMaintenanceCount
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ detail: 'Failed to fetch dashboard data' });
  }
}

module.exports = {
  getDashboard
};
