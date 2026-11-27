const express = require("express");
const router = express.Router();

const githubAnalysisController = require("../controllers/githubAnalysisController");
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
| GitHub Analysis Routes (/api/ai/github-analysis)
|--------------------------------------------------------------------------
*/

// POST /api/ai/github-analysis/analyze - Analyze GitHub portfolio
router.post("/analyze", githubAnalysisController.analyzeGitHubProfile);

// POST /api/ai/github-analysis/improvement-plan - Generate GitHub improvement plan
router.post(
    "/improvement-plan",
    githubAnalysisController.generateGitHubImprovementPlan
);

// POST /api/ai/github-analysis/career-alignment - Evaluate career alignment
router.post(
    "/career-alignment",
    githubAnalysisController.evaluateCareerAlignment
);

module.exports = router;
