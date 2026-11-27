const certificationService = require("../services/certificationService");

const ApiResponse = require("../../shared/utils/ApiResponse");


/*
|--------------------------------------------------------------------------
| Get Student Certifications
|--------------------------------------------------------------------------
| GET /api/student/certifications
|--------------------------------------------------------------------------
*/

const getCertifications = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;


        const certifications =
            await certificationService
                .getStudentCertifications(

                    userId

                );


        return res.status(200).json(

            new ApiResponse(

                200,

                certifications,

                "Student certifications retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Student Certification By ID
|--------------------------------------------------------------------------
| GET /api/student/certifications/:certificationId
|--------------------------------------------------------------------------
*/

const getCertificationById = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;

        const { certificationId } =
            req.params;


        const certification =
            await certificationService
                .getStudentCertificationById(

                    userId,

                    certificationId

                );


        return res.status(200).json(

            new ApiResponse(

                200,

                certification,

                "Student certification retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Add Student Certification
|--------------------------------------------------------------------------
| POST /api/student/certifications
|--------------------------------------------------------------------------
*/

const addCertification = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;

        const certificationData =
            req.body;


        const certification =
            await certificationService
                .addStudentCertification(

                    userId,

                    certificationData

                );


        return res.status(201).json(

            new ApiResponse(

                201,

                certification,

                "Certification added successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Update Student Certification
|--------------------------------------------------------------------------
| PUT /api/student/certifications/:certificationId
|--------------------------------------------------------------------------
*/

const updateCertification = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;

        const { certificationId } =
            req.params;

        const updateData =
            req.body;


        const certification =
            await certificationService
                .updateStudentCertification(

                    userId,

                    certificationId,

                    updateData

                );


        return res.status(200).json(

            new ApiResponse(

                200,

                certification,

                "Certification updated successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Delete Student Certification
|--------------------------------------------------------------------------
| DELETE /api/student/certifications/:certificationId
|--------------------------------------------------------------------------
*/

const deleteCertification = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;

        const { certificationId } =
            req.params;


        const result =
            await certificationService
                .deleteStudentCertification(

                    userId,

                    certificationId

                );


        return res.status(200).json(

            new ApiResponse(

                200,

                result,

                "Certification deleted successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Valid Certifications
|--------------------------------------------------------------------------
| GET /api/student/certifications/valid
|--------------------------------------------------------------------------
*/

const getValidCertifications = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;


        const certifications =
            await certificationService
                .getValidCertifications(

                    userId

                );


        return res.status(200).json(

            new ApiResponse(

                200,

                certifications,

                "Valid certifications retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Expired Certifications
|--------------------------------------------------------------------------
| GET /api/student/certifications/expired
|--------------------------------------------------------------------------
*/

const getExpiredCertifications = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;


        const certifications =
            await certificationService
                .getExpiredCertifications(

                    userId

                );


        return res.status(200).json(

            new ApiResponse(

                200,

                certifications,

                "Expired certifications retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Certification Summary
|--------------------------------------------------------------------------
| GET /api/student/certifications/summary
|--------------------------------------------------------------------------
*/

const getCertificationSummary = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;


        const summary =
            await certificationService
                .getCertificationSummary(

                    userId

                );


        return res.status(200).json(

            new ApiResponse(

                200,

                summary,

                "Certification summary retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Career Certification Recommendations
|--------------------------------------------------------------------------
| GET /api/student/certifications/career/:careerId
|--------------------------------------------------------------------------
*/

const getRecommendedCertifications = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;

        const { careerId } =
            req.params;


        const recommendations =
            await certificationService
                .getRecommendedCertifications(

                    userId,

                    careerId

                );


        return res.status(200).json(

            new ApiResponse(

                200,

                recommendations,

                "Certification recommendations retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Missing Career Certifications
|--------------------------------------------------------------------------
| GET /api/student/certifications/career/:careerId/missing
|--------------------------------------------------------------------------
*/

const getMissingCareerCertifications = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;

        const { careerId } =
            req.params;


        const certifications =
            await certificationService
                .getMissingCareerCertifications(

                    userId,

                    careerId

                );


        return res.status(200).json(

            new ApiResponse(

                200,

                certifications,

                "Missing career certifications retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Calculate Certification Portfolio Score
|--------------------------------------------------------------------------
| GET /api/student/certifications/score
|--------------------------------------------------------------------------
*/

const getCertificationPortfolioScore = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;


        const certifications =
            await certificationService
                .getStudentCertifications(

                    userId

                );


        const score =
            certificationService
                .calculateCertificationPortfolioScore(

                    certifications

                );


        return res.status(200).json(

            new ApiResponse(

                200,

                score,

                "Certification portfolio score calculated successfully."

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

    getCertifications,

    getCertificationById,

    addCertification,

    updateCertification,

    deleteCertification,

    getValidCertifications,

    getExpiredCertifications,

    getCertificationSummary,

    getRecommendedCertifications,

    getMissingCareerCertifications,

    getCertificationPortfolioScore

};