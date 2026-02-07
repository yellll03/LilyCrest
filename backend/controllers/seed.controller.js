const { getDb } = require('../config/database');

// Seed database with sample data
async function seedData(req, res) {
  try {
    const db = getDb();
    
    const sampleRooms = [
      {
        room_id: 'room_quad_001', room_number: 'Q101', room_type: 'Quadruple Sharing',
        bed_type: 'Double Deck Bed', capacity: 4, floor: 1, status: 'available',
        price: 5400.0, regular_price: 6000.0, discount: 10,
        amenities: ['WiFi', 'Air Conditioning', 'Lounge Area', 'Shared Toilet & Shower'],
        images: ['https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800'],
        created_at: new Date()
      },
      {
        room_id: 'room_double_001', room_number: 'D101', room_type: 'Double Sharing',
        bed_type: 'Double Deck Bed', capacity: 2, floor: 1, status: 'available',
        price: 7200.0, regular_price: 9000.0, discount: 20,
        amenities: ['WiFi', 'Air Conditioning', 'Lounge Area', 'Shared Toilet & Shower'],
        images: ['https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800'],
        created_at: new Date()
      },
      {
        room_id: 'room_private_001', room_number: 'P301', room_type: 'Private',
        bed_type: 'Double Bed', capacity: 2, floor: 3, status: 'available',
        price: 13500.0, regular_price: 15000.0, discount: 10,
        amenities: ['WiFi', 'Air Conditioning', 'Private Toilet & Shower', 'Kitchenette'],
        images: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'],
        created_at: new Date()
      }
    ];

    await db.collection('rooms').deleteMany({});
    await db.collection('rooms').insertMany(sampleRooms);

    const sampleAnnouncements = [
      {
        announcement_id: 'ann_001', title: 'Welcome to Lilycrest Gil Puyat!',
        content: 'We\'re excited to have you as part of our community at #7 Gil Puyat Ave. cor Marconi St. Brgy Palanan, Makati City. Contact us at 0917 1000087.',
        author_id: 'admin', priority: 'high', category: 'General', is_active: true, created_at: new Date()
      },
      {
        announcement_id: 'ann_002', title: '🎉 DISCOUNTED Monthly Rates Available!',
        content: 'Avail our discounted monthly rates! Quadruple Sharing: 10% OFF. Double Sharing: 20% OFF. Private Room: 10% OFF.',
        author_id: 'admin', priority: 'high', category: 'Promo', is_active: true, created_at: new Date(Date.now() - 2 * 60 * 60 * 1000)
      },
      {
        announcement_id: 'ann_003', title: 'Monthly Rent Payment Reminder',
        content: 'Please remember that monthly rent is due on the 1st of each month. Grace period: 2 days. Late fee: ₱50/day.',
        author_id: 'admin', priority: 'normal', category: 'Billing', is_active: true, created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      }
    ];

    await db.collection('announcements').deleteMany({});
    await db.collection('announcements').insertMany(sampleAnnouncements);

    const sampleFaqs = [
      { faq_id: 'faq_001', question: 'What are the payment methods accepted?', answer: 'We accept Bank Transfer (BDO or BPI), Online Payment, and Cash at the front desk.', category: 'Billing' },
      { faq_id: 'faq_002', question: 'What is included in the monthly rent?', answer: 'Monthly rent includes WiFi, air conditioning usage, water, and access to common areas.', category: 'Billing' },
      { faq_id: 'faq_003', question: 'What are the quiet hours?', answer: 'Quiet hours are from 10:00 PM to 7:00 AM.', category: 'House Rules' },
      { faq_id: 'faq_004', question: 'How do I submit a maintenance request?', answer: 'Use the Services tab in the app or visit the front desk.', category: 'Maintenance' }
    ];

    await db.collection('faqs').deleteMany({});
    await db.collection('faqs').insertMany(sampleFaqs);

    const existingUser = await db.collection('users').findOne({});
    if (existingUser) {
      const sampleBilling = [
        { billing_id: 'bill_001', user_id: existingUser.user_id, amount: 5400.0, description: 'Monthly Rent - February 2026', billing_type: 'rent', due_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), status: 'pending', created_at: new Date() },
        { billing_id: 'bill_002', user_id: existingUser.user_id, amount: 850.0, description: 'Electricity Bill - January 2026', billing_type: 'electricity', due_date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), status: 'pending', created_at: new Date() },
        { billing_id: 'bill_003', user_id: existingUser.user_id, amount: 450.0, description: 'Water Bill - January 2026', billing_type: 'water', due_date: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000), status: 'pending', created_at: new Date() },
        { billing_id: 'bill_004', user_id: existingUser.user_id, amount: 5400.0, description: 'Monthly Rent - January 2026', billing_type: 'rent', due_date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), status: 'paid', payment_method: 'Bank Transfer - BDO', payment_date: new Date(Date.now() - 32 * 24 * 60 * 60 * 1000), created_at: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000) }
      ];

      await db.collection('billing').deleteMany({});
      await db.collection('billing').insertMany(sampleBilling);
    }

    res.json({ message: 'Seed data created successfully' });
  } catch (error) {
    console.error('Seed error:', error);
    res.status(500).json({ detail: 'Failed to seed data' });
  }
}

module.exports = {
  seedData
};
