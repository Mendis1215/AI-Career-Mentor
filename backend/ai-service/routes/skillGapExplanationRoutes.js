const express = require("express");
const router = express.Router();

const skillGapExplanationController = require("../controllers/skillGapExplanationController");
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
| Skill Gap Explanation Routes (/api/ai/skill-gap)
|--------------------------------------------------------------------------
*/

// POST /api/ai/skill-gap/explain - Explain overall skill gaps
router.post("/explain", skillGapExplanationController.explainSkillGap);

// POST /api/ai/skill-gap/explain-skill - Explain a specific skill gap
router.post(
    "/explain-skill",
    skillGapExplanationController.explainSpecificSkillGap
);

// POST /api/ai/skill-gap/priorities - Generate skill learning priorities
router.post(
    "/priorities",
    skillGapExplanationController.generateSkillLearningPriorities
);

module.exports = router;
