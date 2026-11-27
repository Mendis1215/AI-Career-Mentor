const express = require("express");
const router = express.Router();

const roadmapGuidanceController = require("../controllers/roadmapGuidanceController");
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
| Roadmap Guidance Routes (/api/ai/roadmap-guidance)
|--------------------------------------------------------------------------
*/

// POST /api/ai/roadmap-guidance - Generate personalized roadmap guidance
router.post("/", roadmapGuidanceController.generateRoadmapGuidance);

// POST /api/ai/roadmap-guidance/stage - Generate guidance for a roadmap stage
router.post("/stage", roadmapGuidanceController.generateRoadmapStageGuidance);

// POST /api/ai/roadmap-guidance/compare - Compare learning roadmaps
router.post("/compare", roadmapGuidanceController.compareRoadmaps);

module.exports = router;
