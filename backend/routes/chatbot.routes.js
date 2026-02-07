const express = require('express');
const router = express.Router();
const chatbotController = require('../controllers/chatbot.controller');
const { authMiddleware } = require('../middleware/auth');

// Regular chatbot routes
router.post('/message', authMiddleware, chatbotController.sendMessage);
router.post('/request-admin', authMiddleware, chatbotController.requestAdmin);
router.get('/live-status/:sessionId', authMiddleware, chatbotController.getLiveStatus);
router.post('/close-live-chat', authMiddleware, chatbotController.closeLiveChat);
router.get('/history', authMiddleware, chatbotController.getChatHistory);

// Admin routes
router.get('/admin/live-chats', authMiddleware, chatbotController.getLiveChats);
router.post('/admin/live-chat/accept', authMiddleware, chatbotController.acceptLiveChat);
router.post('/admin/live-chat/message', authMiddleware, chatbotController.sendAdminMessage);

module.exports = router;
