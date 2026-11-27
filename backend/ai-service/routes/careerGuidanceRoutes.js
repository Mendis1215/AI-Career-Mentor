const express = require("express");
const router = express.Router();

const careerGuidanceController = require("../controllers/careerGuidanceController");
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
| Career Guidance Routes (/api/ai/career-guidance)
|--------------------------------------------------------------------------
*/

// POST /api/ai/career-guidance - Generate personalized career guidance
router.post("/", careerGuidanceController.generateCareerGuidance);

// POST /api/ai/career-guidance/specific - Generate guidance for a target career
router.post("/specific", careerGuidanceController.generateSpecificCareerGuidance);

// POST /api/ai/career-guidance/compare - Compare multiple careers
router.post("/compare", careerGuidanceController.generateCareerComparison);

module.exports = router;
