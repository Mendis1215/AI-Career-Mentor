const careerGuidanceService = require("../services/careerGuidanceService");
const ApiResponse = require("../../shared/utils/ApiResponse");
const ApiError = require("../../shared/utils/ApiError");

const getStudentId = (req) =>
    req.user?.userId || req.user?.id || req.user?._id?.toString();

/*
|--------------------------------------------------------------------------
| Generate Career Guidance
|--------------------------------------------------------------------------
| POST /api/ai/career-guidance
|--------------------------------------------------------------------------
*/
const generateCareerGuidance = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const {
            question,
            limit,
            additionalInstructions = ""
        } = req.body || {};

        const result = await careerGuidanceService.generateCareerGuidance({
            studentId,
            question,
            limit,
            additionalInstructions
        });

        return ApiResponse.success(
            res,
            result,
            "Career guidance generated successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Generate Guidance For a Specific Career
|--------------------------------------------------------------------------
| POST /api/ai/career-guidance/specific
|--------------------------------------------------------------------------
*/
const generateSpecificCareerGuidance = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const {
            careerTitle,
            question,
            limit
        } = req.body || {};

        const result =
            await careerGuidanceService.generateSpecificCareerGuidance({
                studentId,
                careerTitle,
                question,
                limit
            });

        return ApiResponse.success(
            res,
            result,
            "Specific career guidance generated successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Compare Careers
|--------------------------------------------------------------------------
| POST /api/ai/career-guidance/compare
|--------------------------------------------------------------------------
*/
const generateCareerComparison = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const {
            careers,
            question = "",
            limit
        } = req.body || {};

        const result = await careerGuidanceService.generateCareerComparison({
            studentId,
            careers,
            question,
            limit
        });

        return ApiResponse.success(
            res,
            result,
            "Career comparison generated successfully."
        );
    } catch (error) {
        next(error);
    }
};

module.exports = {
    generateCareerGuidance,
    generateSpecificCareerGuidance,
    generateCareerComparison
};
