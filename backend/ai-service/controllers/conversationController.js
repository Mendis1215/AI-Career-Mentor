const conversationService = require("../services/conversationService");
const ApiResponse = require("../../shared/utils/ApiResponse");
const ApiError = require("../../shared/utils/ApiError");

const getStudentId = (req) =>
    req.user?.userId || req.user?.id || req.user?._id?.toString();

/*
|--------------------------------------------------------------------------
| Create Conversation
|--------------------------------------------------------------------------
| POST /api/ai/conversations
|--------------------------------------------------------------------------
*/
const createConversation = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const { title = null, type = "chat", metadata = {}, context = {} } =
            req.body || {};

        const conversation = await conversationService.createConversation({
            studentId,
            title,
            type,
            metadata,
            context
        });

        return ApiResponse.created(
            res,
            conversation,
            "Conversation created successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Get Student Conversations
|--------------------------------------------------------------------------
| GET /api/ai/conversations
|--------------------------------------------------------------------------
*/
const getConversations = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const { page, limit, type, status } = req.query;

        const result = await conversationService.getStudentConversations({
            studentId,
            page,
            limit,
            type,
            status
        });

        return ApiResponse.success(
            res,
            result,
            "Conversations retrieved successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Get Conversation By ID
|--------------------------------------------------------------------------
| GET /api/ai/conversations/:conversationId
|--------------------------------------------------------------------------
*/
const getConversationById = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const { conversationId } = req.params;

        const conversation = await conversationService.getConversation({
            conversationId,
            studentId
        });

        return ApiResponse.success(
            res,
            conversation,
            "Conversation retrieved successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Get Conversation With Messages
|--------------------------------------------------------------------------
| GET /api/ai/conversations/:conversationId/details
|--------------------------------------------------------------------------
*/
const getConversationWithMessages = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const { conversationId } = req.params;
        const { limit } = req.query;

        const result = await conversationService.getConversationWithMessages({
            conversationId,
            studentId,
            limit
        });

        return ApiResponse.success(
            res,
            result,
            "Conversation details retrieved successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Get Conversation Messages
|--------------------------------------------------------------------------
| GET /api/ai/conversations/:conversationId/messages
|--------------------------------------------------------------------------
*/
const getMessages = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const { conversationId } = req.params;
        const { limit, before = null } = req.query;

        const messages = await conversationService.getMessages({
            conversationId,
            studentId,
            limit,
            before
        });

        return ApiResponse.success(
            res,
            messages,
            "Conversation messages retrieved successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Add Message to Conversation
|--------------------------------------------------------------------------
| POST /api/ai/conversations/:conversationId/messages
|--------------------------------------------------------------------------
*/
const addMessage = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const { conversationId } = req.params;
        const { role = "user", content, metadata = {} } = req.body || {};

        const message = await conversationService.addMessage({
            conversationId,
            studentId,
            role,
            content,
            metadata
        });

        return ApiResponse.created(
            res,
            message,
            "Message added successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Update Conversation
|--------------------------------------------------------------------------
| PATCH /api/ai/conversations/:conversationId
|--------------------------------------------------------------------------
*/
const updateConversation = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const { conversationId } = req.params;
        const { title, type, metadata, status } = req.body || {};

        const conversation = await conversationService.updateConversation({
            conversationId,
            studentId,
            title,
            type,
            metadata,
            status
        });

        return ApiResponse.success(
            res,
            conversation,
            "Conversation updated successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Clear Conversation Messages
|--------------------------------------------------------------------------
| DELETE /api/ai/conversations/:conversationId/messages
|--------------------------------------------------------------------------
*/
const clearMessages = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const { conversationId } = req.params;

        const result = await conversationService.clearMessages({
            conversationId,
            studentId
        });

        return ApiResponse.success(
            res,
            result,
            "Conversation messages cleared successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Archive (Soft Delete) Conversation
|--------------------------------------------------------------------------
| DELETE /api/ai/conversations/:conversationId
|--------------------------------------------------------------------------
*/
const deleteConversation = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const { conversationId } = req.params;

        const result = await conversationService.deleteConversation({
            conversationId,
            studentId
        });

        return ApiResponse.success(
            res,
            result,
            "Conversation deleted successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Permanently Delete Conversation
|--------------------------------------------------------------------------
| DELETE /api/ai/conversations/:conversationId/permanent
|--------------------------------------------------------------------------
*/
const permanentlyDeleteConversation = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const { conversationId } = req.params;

        const result =
            await conversationService.permanentlyDeleteConversation({
                conversationId,
                studentId
            });

        return ApiResponse.success(
            res,
            result,
            "Conversation permanently deleted successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Get Conversation Statistics
|--------------------------------------------------------------------------
| GET /api/ai/conversations/:conversationId/statistics
|--------------------------------------------------------------------------
*/
const getConversationStatistics = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const { conversationId } = req.params;

        const statistics =
            await conversationService.getConversationStatistics({
                conversationId,
                studentId
            });

        return ApiResponse.success(
            res,
            statistics,
            "Conversation statistics retrieved successfully."
        );
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createConversation,
    getConversations,
    getConversationById,
    getConversationWithMessages,
    getMessages,
    addMessage,
    updateConversation,
    clearMessages,
    deleteConversation,
    permanentlyDeleteConversation,
    getConversationStatistics
};
