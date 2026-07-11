const express = require('express');
const router = express.Router();
const messageController = require('../controllers/message.controller');
const auth = require('../middlewares/auth.middleware');
router.get('/conversations', auth, messageController.getConversations);
router.delete('/conversations/:id', auth, messageController.deleteConversation);
router.get('/:conversationId', auth, messageController.getMessages);
router.post('/send', auth, messageController.sendMessage);

module.exports = router;
