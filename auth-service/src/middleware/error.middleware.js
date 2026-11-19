export const globalErrorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal Server Error';
    let errors = err.errors || [];

    // 1. Handle invalid MongoDB ObjectId format
    if (err.name === 'CastError') {
        statusCode = 400;
        message = `Invalid ${err.path}: ${err.value}`;
        errors = [{ field: err.path, message }];
    }

    // 2. Handle duplicate unique key (e.g. duplicate email)
    if (err.code === 11000) {
        statusCode = 409;
        const field = Object.keys(err.keyValue || {})[0] || 'Field';
        message = `${field} already exists. Please use another value!`;
        errors = [{ field, message }];
    }

    // 3. Handle Mongoose validation errors
    if (err.name === 'ValidationError') {
        statusCode = 422;
        message = 'Validation failed on submitted payload';
        errors = Object.keys(err.errors || {}).map(key => ({
            field: key,
            message: err.errors[key].message
        }));
    }

    if (errors.length === 0) {
        errors = [{ message }];
    }

    res.status(statusCode).json({
        success: false,
        message,
        errors
    });
};

export default globalErrorHandler;
