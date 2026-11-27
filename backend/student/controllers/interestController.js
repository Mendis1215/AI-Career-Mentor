const interestService = require("../services/interestService");

const ApiResponse = require("../../shared/utils/ApiResponse");


/*
|--------------------------------------------------------------------------
| Get Student Interests
|--------------------------------------------------------------------------
| GET /api/student/interests
|--------------------------------------------------------------------------
*/

const getInterests = async (req, res, next) => {

    try {

        const userId = req.user.id;


        const interests =
            await interestService.getStudentInterests(
                userId
            );


        return res.status(200).json(

            new ApiResponse(

                200,

                interests,

                "Student interests retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Student Interest By ID
|--------------------------------------------------------------------------
| GET /api/student/interests/:interestId
|--------------------------------------------------------------------------
*/

const getInterestById = async (req, res, next) => {

    try {

        const userId = req.user.id;

        const { interestId } =
            req.params;


        const interest =
            await interestService.getStudentInterestById(

                userId,

                interestId

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                interest,

                "Student interest retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Add Student Interest
|--------------------------------------------------------------------------
| POST /api/student/interests
|--------------------------------------------------------------------------
*/

const addInterest = async (req, res, next) => {

    try {

        const userId = req.user.id;

        const interestData =
            req.body;


        const interest =
            await interestService.addStudentInterest(

                userId,

                interestData

            );


        return res.status(201).json(

            new ApiResponse(

                201,

                interest,

                "Interest added successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Update Student Interest
|--------------------------------------------------------------------------
| PUT /api/student/interests/:interestId
|--------------------------------------------------------------------------
*/

const updateInterest = async (req, res, next) => {

    try {

        const userId = req.user.id;

        const { interestId } =
            req.params;

        const updateData =
            req.body;


        const interest =
            await interestService.updateStudentInterest(

                userId,

                interestId,

                updateData

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                interest,

                "Interest updated successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Delete Student Interest
|--------------------------------------------------------------------------
| DELETE /api/student/interests/:interestId
|--------------------------------------------------------------------------
*/

const deleteInterest = async (req, res, next) => {

    try {

        const userId = req.user.id;

        const { interestId } =
            req.params;


        const result =
            await interestService.deleteStudentInterest(

                userId,

                interestId

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                result,

                "Interest deleted successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Interests By Category
|--------------------------------------------------------------------------
| GET /api/student/interests/category/:category
|--------------------------------------------------------------------------
*/

const getInterestsByCategory = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;

        const { category } =
            req.params;


        const interests =
            await interestService.getInterestsByCategory(

                userId,

                category

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                interests,

                "Interests retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Interest Summary
|--------------------------------------------------------------------------
| GET /api/student/interests/summary
|--------------------------------------------------------------------------
*/

const getInterestSummary = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;


        const summary =
            await interestService.getInterestSummary(

                userId

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                summary,

                "Interest summary retrieved successfully."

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

    getInterests,

    getInterestById,

    addInterest,

    updateInterest,

    deleteInterest,

    getInterestsByCategory,

    getInterestSummary

};