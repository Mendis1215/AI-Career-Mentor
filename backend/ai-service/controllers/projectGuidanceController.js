const projectGuidanceService = require("../services/projectGuidanceService");
const ApiResponse = require("../../shared/utils/ApiResponse");
const ApiError = require("../../shared/utils/ApiError");

const getStudentId = (req) =>
    req.user?.userId || req.user?.id || req.user?._id?.toString();

/*
|--------------------------------------------------------------------------
| Recommend Projects
|--------------------------------------------------------------------------
| POST /api/ai/project-guidance/recommend
|--------------------------------------------------------------------------
*/
const recommendProjects = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const {
            question,
            careerTitle = null,
            preferredTechnologies = [],
            limit
        } = req.body || {};

        const result = await projectGuidanceService.recommendProjects({
            studentId,
            question,
            careerTitle,
            preferredTechnologies,
            limit
        });

        return ApiResponse.success(
            res,
            result,
            "Project recommendations generated successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Generate Project Implementation Guidance
|--------------------------------------------------------------------------
| POST /api/ai/project-guidance/implement
|--------------------------------------------------------------------------
*/
const generateProjectImplementationGuidance = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const {
            projectData,
            question = null,
            limit
        } = req.body || {};

        const result =
            await projectGuidanceService.generateProjectImplementationGuidance({
                studentId,
                projectData,
                question,
                limit
            });

        return ApiResponse.success(
            res,
            result,
            "Project implementation guidance generated successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Suggest Project Improvements
|--------------------------------------------------------------------------
| POST /api/ai/project-guidance/improve
|--------------------------------------------------------------------------
*/
const suggestProjectImprovements = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const {
            projectData,
            question = null,
            limit
        } = req.body || {};

        const result =
            await projectGuidanceService.suggestProjectImprovements({
                studentId,
                projectData,
                question,
                limit
            });

        return ApiResponse.success(
            res,
            result,
            "Project improvement suggestions generated successfully."
        );
    } catch (error) {
        next(error);
    }
};

module.exports = {
    recommendProjects,
    generateProjectImplementationGuidance,
    suggestProjectImprovements
};
