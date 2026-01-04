const Joi = require('joi')
const AppError = require('../utils/AppError')

exports.validateRegistration = (req, res, next) => {
    const schema = Joi.object({
        name: Joi.string().required(),
        email: Joi.string().email().required(),
        password: Joi.string().min(8).required(),
        phone: Joi.string().pattern(/^[0-9]{10,15}$/).required()
            .messages({ 'string.pattern.base': 'Phone number must be between 10-15 digits' }),
        role: Joi.string().valid('user', 'seller', 'admin')
    });

    const { error } = schema.validate(req.body);
    if (error) return next(new AppError(error.details[0].message, 400));
    next();
};


exports.validateProduct = (req, res, next) => {
    const schema = Joi.object({
        name: Joi.string().min(3).max(100).required().messages({
            'string.empty': 'Product name cannot be empty',
            'string.min': 'Product name must be at least 3 characters'
        }),
        description: Joi.string().required(),
        price: Joi.number().positive().required().messages({
            'number.positive': 'Price must be a positive number'
        }),
        category: Joi.string()
            .valid('Electronics', 'Clothing', 'Home', 'Books', 'Beauty')
            .required(),
        stock: Joi.number().integer().min(0).default(0),
        ratingsAverage: Joi.number().min(1).max(5)
    });

    //  Validate the text fields in req.body
    const { error } = schema.validate(req.body);

    if (error) {
        const message = error.details.map(el => el.message).join(', ');
        return next(new AppError(message, 400));
    }

    //  The manual check for the image file
    // req.file is populated by Multer if the upload is successful
    if (!req.file) {
        return next(new AppError('Please upload a product image', 400));
    }

    next();
};