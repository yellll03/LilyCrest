const express = require('express');
const router = express.Router();
const announcementController = require('../controllers/announcement.controller');

router.get('/', announcementController.getAllAnnouncements);

module.exports = router;
