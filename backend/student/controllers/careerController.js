const careerRecommendationService = require("../services/careerRecommendationService");
const skillGapService = require("../services/skillGapService");
const readinessService = require("../services/readinessService");

const ApiResponse = require("../../shared/utils/ApiResponse");


/*
|--------------------------------------------------------------------------
| Get Career Recommendations
|--------------------------------------------------------------------------
| GET /api/student/careers/recommendations
|--------------------------------------------------------------------------
*/

const getCareerRecommendations = async (
    req,
    res,
    next
) => {

    try {

        const userId = req.user.id;


        const recommendations =
            await careerRecommendationService
                .getCareerRecommendations(
                    userId
                );


        return res.status(200).json(

            new ApiResponse(

                200,

                recommendations,

                "Career recommendations retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Career Recommendation By ID
|--------------------------------------------------------------------------
| GET /api/student/careers/recommendations/:careerId
|--------------------------------------------------------------------------
*/

const getCareerRecommendationById = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;

        const { careerId } =
            req.params;


        const recommendation =
            await careerRecommendationService
                .getCareerRecommendationById(

                    userId,

                    careerId

                );


        return res.status(200).json(

            new ApiResponse(

                200,

                recommendation,

                "Career recommendation retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Career Details
|--------------------------------------------------------------------------
| GET /api/student/careers/:careerId
|--------------------------------------------------------------------------
*/

const getCareerDetails = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;

        const { careerId } =
            req.params;


        const career =
            await careerRecommendationService
                .getCareerDetails(

                    userId,

                    careerId

                );


        return res.status(200).json(

            new ApiResponse(

                200,

                career,

                "Career details retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Career Skill Gap
|--------------------------------------------------------------------------
| GET /api/student/careers/:careerId/skill-gap
|--------------------------------------------------------------------------
*/

const getCareerSkillGap = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;

        const { careerId } =
            req.params;


        const skillGap =
            await skillGapService
                .getCareerSkillGap(

                    userId,

                    careerId

                );


        return res.status(200).json(

            new ApiResponse(

                200,

                skillGap,

                "Career skill gap retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Overall Skill Gap
|--------------------------------------------------------------------------
| GET /api/student/careers/skill-gap
|--------------------------------------------------------------------------
*/

const getOverallSkillGap = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;


        const skillGap =
            await skillGapService
                .getOverallSkillGap(

                    userId

                );


        return res.status(200).json(

            new ApiResponse(

                200,

                skillGap,

                "Overall skill gap retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Internship Readiness
|--------------------------------------------------------------------------
| GET /api/student/careers/:careerId/readiness
|--------------------------------------------------------------------------
*/

const getCareerReadiness = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;

        const { careerId } =
            req.params;


        const readiness =
            await readinessService
                .calculateCareerReadiness(

                    userId,

                    careerId

                );


        return res.status(200).json(

            new ApiResponse(

                200,

                readiness,

                "Career readiness calculated successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Overall Internship Readiness
|--------------------------------------------------------------------------
| GET /api/student/careers/readiness
|--------------------------------------------------------------------------
*/

const getOverallReadiness = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;


        const readiness =
            await readinessService
                .calculateOverallReadiness(

                    userId

                );


        return res.status(200).json(

            new ApiResponse(

                200,

                readiness,

                "Overall internship readiness calculated successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Career Comparison
|--------------------------------------------------------------------------
| POST /api/student/careers/compare
|--------------------------------------------------------------------------
*/

const compareCareers = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;

        const { careerIds } =
            req.body;


        const comparison =
            await careerRecommendationService
                .compareCareers(

                    userId,

                    careerIds

                );


        return res.status(200).json(

            new ApiResponse(

                200,

                comparison,

                "Career comparison completed successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Save Selected Career
|--------------------------------------------------------------------------
| PUT /api/student/careers/:careerId/select
|--------------------------------------------------------------------------
*/

const selectCareer = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;

        const { careerId } =
            req.params;


        const result =
            await careerRecommendationService
                .selectCareer(

                    userId,

                    careerId

                );


        return res.status(200).json(

            new ApiResponse(

                200,

                result,

                "Career selected successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Selected Career
|--------------------------------------------------------------------------
| GET /api/student/careers/selected
|--------------------------------------------------------------------------
*/

const getSelectedCareer = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;


        const career =
            await careerRecommendationService
                .getSelectedCareer(

                    userId

                );


        return res.status(200).json(

            new ApiResponse(

                200,

                career,

                "Selected career retrieved successfully."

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

    getCareerRecommendations,

    getCareerRecommendationById,

    getCareerDetails,

    getCareerSkillGap,

    getOverallSkillGap,

    getCareerReadiness,

    getOverallReadiness,

    compareCareers,

    selectCareer,

    getSelectedCareer

};