const skillGapExplanationService = require("../services/skillGapExplanationService");
const ApiResponse = require("../../shared/utils/ApiResponse");
const ApiError = require("../../shared/utils/ApiError");

const getStudentId = (req) =>
    req.user?.userId || req.user?.id || req.user?._id?.toString();

/*
|--------------------------------------------------------------------------
| Explain Student Skill Gaps
|--------------------------------------------------------------------------
| POST /api/ai/skill-gap/explain
|--------------------------------------------------------------------------
*/
const explainSkillGap = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const {
            question,
            careerId = null,
            careerTitle = null,
            skillGapAnalysis = null,
            limit
        } = req.body || {};

        const result = await skillGapExplanationService.explainSkillGap({
            studentId,
            question,
            careerId,
            careerTitle,
            skillGapAnalysis,
            limit
        });

        return ApiResponse.success(
            res,
            result,
            "Skill gap explanation generated successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Explain a Specific Skill Gap
|--------------------------------------------------------------------------
| POST /api/ai/skill-gap/explain-skill
|--------------------------------------------------------------------------
*/
const explainSpecificSkillGap = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const {
            skillName,
            question = null,
            careerId = null,
            careerTitle = null,
            skillGapAnalysis = null,
            limit
        } = req.body || {};

        const result =
            await skillGapExplanationService.explainSpecificSkillGap({
                studentId,
                skillName,
                question,
                careerId,
                careerTitle,
                skillGapAnalysis,
                limit
            });

        return ApiResponse.success(
            res,
            result,
            "Specific skill gap explanation generated successfully."
        );
    } catch (error) {
        next(error);
    }
};

/*
|--------------------------------------------------------------------------
| Generate Skill Learning Priorities
|--------------------------------------------------------------------------
| POST /api/ai/skill-gap/priorities
|--------------------------------------------------------------------------
*/
const generateSkillLearningPriorities = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        if (!studentId) {
            throw new ApiError(401, "Authentication required.");
        }

        const {
            careerId = null,
            careerTitle = null,
            skillGapAnalysis = null,
            question,
            limit
        } = req.body || {};

        const result =
            await skillGapExplanationService.generateSkillLearningPriorities({
                studentId,
                careerId,
                careerTitle,
                skillGapAnalysis,
                question,
                limit
            });

        return ApiResponse.success(
            res,
            result,
            "Skill learning priorities generated successfully."
        );
    } catch (error) {
        next(error);
    }
};

module.exports = {
    explainSkillGap,
    explainSpecificSkillGap,
    generateSkillLearningPriorities
};
