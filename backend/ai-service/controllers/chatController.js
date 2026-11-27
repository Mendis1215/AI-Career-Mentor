const chatService = require("../services/chatService");
const ApiResponse = require("../../shared/utils/ApiResponse");
const ApiError = require("../../shared/utils/ApiError");

const getStudentId = (req) =>
    req.user?.userId || req.user?.id || req.user?._id?.toString();

/*
|--------------------------------------------------------------------------
| Send Chat Message
|--------------------------------------------------------------------------
| POST /api/ai/chat/message
|--------------------------------------------------------------------------
*/
const sendMessage = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const { message, conversationId = null } = req.body || {};

        const result = await chatService.sendMessage({
            studentId,
            message,
            conversationId
        });

        return ApiResponse.success(
            res,
            result,
            "Chat response generated successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Preview Chat Message (Without Saving)
|--------------------------------------------------------------------------
| POST /api/ai/chat/preview
|--------------------------------------------------------------------------
*/
const previewMessage = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const { message, conversationId = null } = req.body || {};

        const result = await chatService.previewMessage({
            studentId,
            message,
            conversationId
        });

        return ApiResponse.success(
            res,
            result,
            "Chat preview generated successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Create New Chat Conversation
|--------------------------------------------------------------------------
| POST /api/ai/chat/conversations
|--------------------------------------------------------------------------
*/
const createNewChat = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const { title = null } = req.body || {};

        const conversation = await chatService.createNewChat({
            studentId,
            title
        });

        return ApiResponse.created(
            res,
            conversation,
            "Chat conversation created successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Get Chat Details (Conversation + Messages)
|--------------------------------------------------------------------------
| GET /api/ai/chat/:conversationId
|--------------------------------------------------------------------------
*/
const getChatDetails = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const { conversationId } = req.params;
        const { limit } = req.query;

        const details = await chatService.getChatDetails({
            studentId,
            conversationId,
            limit
        });

        return ApiResponse.success(
            res,
            details,
            "Chat details retrieved successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Get Chat History
|--------------------------------------------------------------------------
| GET /api/ai/chat/:conversationId/history
|--------------------------------------------------------------------------
*/
const getChatHistory = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const { conversationId } = req.params;
        const { limit } = req.query;

        const messages = await chatService.getChatHistory({
            studentId,
            conversationId,
            limit
        });

        return ApiResponse.success(
            res,
            messages,
            "Chat history retrieved successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Get Chat Statistics
|--------------------------------------------------------------------------
| GET /api/ai/chat/:conversationId/statistics
|--------------------------------------------------------------------------
*/
const getChatStatistics = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const { conversationId } = req.params;

        const statistics = await chatService.getChatStatistics({
            studentId,
            conversationId
        });

        return ApiResponse.success(
            res,
            statistics,
            "Chat statistics retrieved successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Clear Chat Messages
|--------------------------------------------------------------------------
| DELETE /api/ai/chat/:conversationId/messages
|--------------------------------------------------------------------------
*/
const clearChat = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const { conversationId } = req.params;

        const result = await chatService.clearChat({
            studentId,
            conversationId
        });

        return ApiResponse.success(
            res,
            result,
            "Chat messages cleared successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Delete Chat Conversation
|--------------------------------------------------------------------------
| DELETE /api/ai/chat/:conversationId
|--------------------------------------------------------------------------
*/
const deleteChat = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const { conversationId } = req.params;

        const result = await chatService.deleteChat({
            studentId,
            conversationId
        });

        return ApiResponse.success(
            res,
            result,
            "Chat conversation deleted successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Check Chat Availability
|--------------------------------------------------------------------------
| GET /api/ai/chat/availability
|--------------------------------------------------------------------------
*/
const checkChatAvailability = async (req, res, next) => {
    try {
        const availability = chatService.checkChatAvailability();

        return ApiResponse.success(
            res,
            availability,
            "Chat availability retrieved successfully."
        );
    } catch (error) {
        next(error);
    }
};

module.exports = {
    sendMessage,
    previewMessage,
    createNewChat,
    getChatDetails,
    getChatHistory,
    getChatStatistics,
    clearChat,
    deleteChat,
    checkChatAvailability
};
