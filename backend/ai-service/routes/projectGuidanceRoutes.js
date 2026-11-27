const express = require("express");
const router = express.Router();

const projectGuidanceController = require("../controllers/projectGuidanceController");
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
| Project Guidance Routes (/api/ai/project-guidance)
|--------------------------------------------------------------------------
*/

// POST /api/ai/project-guidance/recommend - Recommend projects for the student
router.post("/recommend", projectGuidanceController.recommendProjects);

// POST /api/ai/project-guidance/implement - Generate project implementation steps
router.post(
    "/implement",
    projectGuidanceController.generateProjectImplementationGuidance
);

// POST /api/ai/project-guidance/improve - Suggest improvements for a project
router.post("/improve", projectGuidanceController.suggestProjectImprovements);

module.exports = router;
