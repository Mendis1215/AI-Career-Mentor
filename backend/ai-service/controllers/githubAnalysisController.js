const githubAnalysisService = require("../services/githubAnalysisService");
const ApiResponse = require("../../shared/utils/ApiResponse");
const ApiError = require("../../shared/utils/ApiError");

const getStudentId = (req) =>
    req.user?.userId || req.user?.id || req.user?._id?.toString();

/*
|--------------------------------------------------------------------------
| Analyze GitHub Profile
|--------------------------------------------------------------------------
| POST /api/ai/github-analysis/analyze
|--------------------------------------------------------------------------
*/
const analyzeGitHubProfile = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const {
            username = null,
            githubData = null,
            question,
            limit
        } = req.body || {};

        const result = await githubAnalysisService.analyzeGitHubProfile({
            studentId,
            username,
            githubData,
            question,
            limit
        });

        return ApiResponse.success(
            res,
            result,
            "GitHub portfolio analysis generated successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Generate GitHub Improvement Plan
|--------------------------------------------------------------------------
| POST /api/ai/github-analysis/improvement-plan
|--------------------------------------------------------------------------
*/
const generateGitHubImprovementPlan = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const {
            username = null,
            githubData = null,
            question,
            limit
        } = req.body || {};

        const result =
            await githubAnalysisService.generateGitHubImprovementPlan({
                studentId,
                username,
                githubData,
                question,
                limit
            });

        return ApiResponse.success(
            res,
            result,
            "GitHub improvement plan generated successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Evaluate GitHub Career Alignment
|--------------------------------------------------------------------------
| POST /api/ai/github-analysis/career-alignment
|--------------------------------------------------------------------------
*/
const evaluateCareerAlignment = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const {
            username = null,
            githubData = null,
            careerTitle,
            question = null,
            limit
        } = req.body || {};

        const result = await githubAnalysisService.evaluateCareerAlignment({
            studentId,
            username,
            githubData,
            careerTitle,
            question,
            limit
        });

        return ApiResponse.success(
            res,
            result,
            "GitHub career alignment evaluation generated successfully."
        );
    } catch (error) {
        next(error);
    }
};

module.exports = {
    analyzeGitHubProfile,
    generateGitHubImprovementPlan,
    evaluateCareerAlignment
};
