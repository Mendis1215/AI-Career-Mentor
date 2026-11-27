const roadmapService = require("../services/roadmapService");

const ApiResponse = require("../../shared/utils/ApiResponse");


/*
|--------------------------------------------------------------------------
| Get Student Roadmap
|--------------------------------------------------------------------------
| GET /api/student/roadmaps
|--------------------------------------------------------------------------
*/

const getRoadmaps = async (req, res, next) => {

    try {

        const userId = req.user.id;


        const roadmaps =
            await roadmapService.getStudentRoadmaps(
                userId
            );


        return res.status(200).json(

            new ApiResponse(

                200,

                roadmaps,

                "Student roadmaps retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Roadmap By ID
|--------------------------------------------------------------------------
| GET /api/student/roadmaps/:roadmapId
|--------------------------------------------------------------------------
*/

const getRoadmapById = async (req, res, next) => {

    try {

        const userId = req.user.id;

        const { roadmapId } = req.params;


        const roadmap =
            await roadmapService.getRoadmapById(

                userId,

                roadmapId

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                roadmap,

                "Roadmap retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Selected Career Roadmap
|--------------------------------------------------------------------------
| GET /api/student/roadmaps/career/:careerId
|--------------------------------------------------------------------------
*/

const getCareerRoadmap = async (
    req,
    res,
    next
) => {

    try {

        const userId = req.user.id;

        const { careerId } = req.params;


        const roadmap =
            await roadmapService.getCareerRoadmap(

                userId,

                careerId

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                roadmap,

                "Career roadmap retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Roadmap Progress
|--------------------------------------------------------------------------
| GET /api/student/roadmaps/:roadmapId/progress
|--------------------------------------------------------------------------
*/

const getRoadmapProgress = async (
    req,
    res,
    next
) => {

    try {

        const userId = req.user.id;

        const { roadmapId } = req.params;


        const progress =
            await roadmapService.getRoadmapProgress(

                userId,

                roadmapId

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                progress,

                "Roadmap progress retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Update Roadmap Stage Progress
|--------------------------------------------------------------------------
| PUT /api/student/roadmaps/:roadmapId/stages/:stageId
|--------------------------------------------------------------------------
*/

const updateStageProgress = async (
    req,
    res,
    next
) => {

    try {

        const userId = req.user.id;

        const {
            roadmapId,
            stageId
        } = req.params;

        const progressData =
            req.body;


        const progress =
            await roadmapService.updateStageProgress(

                userId,

                roadmapId,

                stageId,

                progressData

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                progress,

                "Roadmap stage progress updated successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Mark Roadmap Stage Complete
|--------------------------------------------------------------------------
| PUT /api/student/roadmaps/:roadmapId/stages/:stageId/complete
|--------------------------------------------------------------------------
*/

const completeRoadmapStage = async (
    req,
    res,
    next
) => {

    try {

        const userId = req.user.id;

        const {
            roadmapId,
            stageId
        } = req.params;


        const result =
            await roadmapService.completeRoadmapStage(

                userId,

                roadmapId,

                stageId

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                result,

                "Roadmap stage completed successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Reset Roadmap Progress
|--------------------------------------------------------------------------
| PUT /api/student/roadmaps/:roadmapId/reset
|--------------------------------------------------------------------------
*/

const resetRoadmapProgress = async (
    req,
    res,
    next
) => {

    try {

        const userId = req.user.id;

        const { roadmapId } = req.params;


        const result =
            await roadmapService.resetRoadmapProgress(

                userId,

                roadmapId

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                result,

                "Roadmap progress reset successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Recommended Next Stage
|--------------------------------------------------------------------------
| GET /api/student/roadmaps/:roadmapId/next
|--------------------------------------------------------------------------
*/

const getNextStage = async (
    req,
    res,
    next
) => {

    try {

        const userId = req.user.id;

        const { roadmapId } = req.params;


        const nextStage =
            await roadmapService.getNextStage(

                userId,

                roadmapId

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                nextStage,

                "Next roadmap stage retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Roadmap Summary
|--------------------------------------------------------------------------
| GET /api/student/roadmaps/:roadmapId/summary
|--------------------------------------------------------------------------
*/

const getRoadmapSummary = async (
    req,
    res,
    next
) => {

    try {

        const userId = req.user.id;

        const { roadmapId } = req.params;


        const summary =
            await roadmapService.getRoadmapSummary(

                userId,

                roadmapId

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                summary,

                "Roadmap summary retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Export Controllers
|--------------------------------------------------------------------------
*/

module.exports = {

    getRoadmaps,

    getRoadmapById,

    getCareerRoadmap,

    getRoadmapProgress,

    updateStageProgress,

    completeRoadmapStage,

    resetRoadmapProgress,

    getNextStage,

    getRoadmapSummary

};