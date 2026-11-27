const roadmapGuidanceService = require("../services/roadmapGuidanceService");
const ApiResponse = require("../../shared/utils/ApiResponse");
const ApiError = require("../../shared/utils/ApiError");

const getStudentId = (req) =>
    req.user?.userId || req.user?.id || req.user?._id?.toString();

/*
|--------------------------------------------------------------------------
| Generate Personalized Roadmap Guidance
|--------------------------------------------------------------------------
| POST /api/ai/roadmap-guidance
|--------------------------------------------------------------------------
*/
const generateRoadmapGuidance = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const {
            question,
            roadmapTitle = null,
            roadmapId = null,
            limit,
            additionalInstructions = null
        } = req.body || {};

        const result = await roadmapGuidanceService.generateRoadmapGuidance({
            studentId,
            question,
            roadmapTitle,
            roadmapId,
            limit,
            additionalInstructions
        });

        return ApiResponse.success(
            res,
            result,
            "Roadmap guidance generated successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Generate Guidance For a Roadmap Stage
|--------------------------------------------------------------------------
| POST /api/ai/roadmap-guidance/stage
|--------------------------------------------------------------------------
*/
const generateRoadmapStageGuidance = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const {
            roadmapTitle,
            stageTitle,
            question,
            roadmapId = null,
            stageId = null,
            limit
        } = req.body || {};

        const result =
            await roadmapGuidanceService.generateRoadmapStageGuidance({
                studentId,
                roadmapTitle,
                stageTitle,
                question,
                roadmapId,
                stageId,
                limit
            });

        return ApiResponse.success(
            res,
            result,
            "Roadmap stage guidance generated successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Compare Learning Roadmaps
|--------------------------------------------------------------------------
| POST /api/ai/roadmap-guidance/compare
|--------------------------------------------------------------------------
*/
const compareRoadmaps = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const {
            roadmaps,
            question,
            limit
        } = req.body || {};

        const result = await roadmapGuidanceService.compareRoadmaps({
            studentId,
            roadmaps,
            question,
            limit
        });

        return ApiResponse.success(
            res,
            result,
            "Roadmap comparison generated successfully."
        );
    } catch (error) {
        next(error);
    }
};

module.exports = {
    generateRoadmapGuidance,
    generateRoadmapStageGuidance,
    compareRoadmaps
};
