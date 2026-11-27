const express = require("express");
const router = express.Router();

const chatController = require("../controllers/chatController");
const authenticate = require("../../shared/middleware/authMiddleware");
const authorizeRoles = require("../../shared/middleware/roleMiddleware");
const { USER_ROLES } = require("../../shared/utils/constants");

const allowStudentOrAdmin = authorizeRoles(
    USER_ROLES.STUDENT,
    USER_ROLES.ADMIN
);

router.use(authenticate, allowStudentOrAdmin);

/*
|--------------------------------------------------------------------------
| Chat Routes (/api/ai/chat)
|--------------------------------------------------------------------------
*/

// GET /api/ai/chat/availability - Check AI chat dependencies availability
router.get("/availability", chatController.checkChatAvailability);

// POST /api/ai/chat/conversations - Create a new chat conversation
router.post("/conversations", chatController.createNewChat);

// POST /api/ai/chat/message - Send a chat message and get AI response
router.post("/message", chatController.sendMessage);

// POST /api/ai/chat/preview - Preview an AI chat response without saving
router.post("/preview", chatController.previewMessage);

// GET /api/ai/chat/:conversationId - Get conversation details with messages
router.get("/:conversationId", chatController.getChatDetails);

// GET /api/ai/chat/:conversationId/history - Get conversation message history
router.get("/:conversationId/history", chatController.getChatHistory);

// GET /api/ai/chat/:conversationId/statistics - Get chat statistics
router.get("/:conversationId/statistics", chatController.getChatStatistics);

// DELETE /api/ai/chat/:conversationId/messages - Clear chat messages
router.delete("/:conversationId/messages", chatController.clearChat);

// DELETE /api/ai/chat/:conversationId - Delete (archive) chat conversation
router.delete("/:conversationId", chatController.deleteChat);

module.exports = router;
