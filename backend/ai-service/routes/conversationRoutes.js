const express = require("express");
const router = express.Router();

const conversationController = require("../controllers/conversationController");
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
| Conversation Routes (/api/ai/conversations)
|--------------------------------------------------------------------------
*/

// GET /api/ai/conversations - List conversations for authenticated student
router.get("/", conversationController.getConversations);

// POST /api/ai/conversations - Create a new conversation
router.post("/", conversationController.createConversation);

// GET /api/ai/conversations/:conversationId - Get conversation metadata
router.get("/:conversationId", conversationController.getConversationById);

// GET /api/ai/conversations/:conversationId/details - Get conversation + messages
router.get(
    "/:conversationId/details",
    conversationController.getConversationWithMessages
);

// GET /api/ai/conversations/:conversationId/messages - Get conversation messages
router.get("/:conversationId/messages", conversationController.getMessages);

// POST /api/ai/conversations/:conversationId/messages - Add a message
router.post("/:conversationId/messages", conversationController.addMessage);

// GET /api/ai/conversations/:conversationId/statistics - Get conversation statistics
router.get(
    "/:conversationId/statistics",
    conversationController.getConversationStatistics
);

// PATCH /api/ai/conversations/:conversationId - Update conversation
router.patch("/:conversationId", conversationController.updateConversation);

// PUT /api/ai/conversations/:conversationId - Update conversation
router.put("/:conversationId", conversationController.updateConversation);

// DELETE /api/ai/conversations/:conversationId/messages - Clear messages
router.delete(
    "/:conversationId/messages",
    conversationController.clearMessages
);

// DELETE /api/ai/conversations/:conversationId/permanent - Hard delete conversation
router.delete(
    "/:conversationId/permanent",
    conversationController.permanentlyDeleteConversation
);

// DELETE /api/ai/conversations/:conversationId - Soft delete (archive) conversation
router.delete("/:conversationId", conversationController.deleteConversation);

module.exports = router;
