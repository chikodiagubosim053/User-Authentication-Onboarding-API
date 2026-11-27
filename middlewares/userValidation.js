const Joi = require('joi');

const registerValidation = (req, res, next) => {
    const schema = Joi.object({
        firstName: Joi.string().trim().min(2).max(50).pattern(/^[a-zA-Z]+(?: [a-zA-Z]+)*$/).required().messages({
            'string.empty': 'First name cannot be empty',
            'string.min': 'First name must be at least 2 characters long',
            'string.max': 'First name cannot exceed 50 characters',
            'string.pattern.base': 'First name must contain only letters and spaces',
            'any.required': 'First name is required'
        }),
        lastName: Joi.string().trim().min(2).max(50).pattern(/^[a-zA-Z]+(?: [a-zA-Z]+)*$/).required().messages({
            'string.empty': 'Last name cannot be empty',
            'string.min': 'Last name must be at least 2 characters long',
            'string.max': 'Last name cannot exceed 50 characters',
            'string.pattern.base': 'Last name must contain only letters and spaces',
            'any.required': 'Last name is required'
        }),
        email: Joi.string().email().lowercase().trim().required().messages({
            'string.empty': 'Email cannot be empty',
            'string.email': 'Please provide a valid email address',
            'any.required': 'Email is required'
        }),
        password: Joi.string().min(8).max(30).required().messages({
            'string.empty': 'Password cannot be empty',
            'string.min': 'Password must be at least 8 characters long',
            'string.max': 'Password cannot exceed 30 characters',
            'any.required': 'Password is required'
        }),
        confirmPassword: Joi.string().valid(Joi.ref('password')).required().messages({
            'any.only': 'Passwords do not match',
            'any.required': 'Confirm password is required'
        })
    });

    const { error } = schema.validate(req.body);

    if (error) {
        return res.status(400).json({
            error: error.details[0].message
        });
    }

    next();
};

const verifyEmailValidation = (req, res, next) => {
    const schema = Joi.object({
        email: Joi.string().email().lowercase().trim().required().messages({
            'string.empty': 'Email cannot be empty',
            'string.email': 'Please provide a valid email address',
            'any.required': 'Email is required'
        }),
        emailVerificationCode: Joi.string().length(6).pattern(/^[0-9]+$/).required().messages({
            'string.empty': 'Verification code cannot be empty',
            'string.length': 'Verification code must be exactly 6 digits',
            'string.pattern.base': 'Verification code must contain only numbers',
            'any.required': 'Verification code is required'
        })
    });

    const { error } = schema.validate(req.body);

    if (error) {
        return res.status(400).json({
            error: error.details[0].message
        });
    }

    next();
};

const loginValidation = (req, res, next) => {
    const schema = Joi.object({
        email: Joi.string().email().lowercase().trim().required().messages({
            'string.empty': 'Email cannot be empty',
            'string.email': 'Please provide a valid email address',
            'any.required': 'Email is required'
        }),
        password: Joi.string().required().messages({
            'string.empty': 'Password cannot be empty',
            'any.required': 'Password is required'
        })
    });

    const { error } = schema.validate(req.body);

    if (error) {
        return res.status(400).json({
            error: error.details[0].message
        });
    }

    next();
};

const forgotPasswordValidation = (req, res, next) => {
    const schema = Joi.object({
        email: Joi.string().email().lowercase().trim().required().messages({
            'string.empty': 'Email cannot be empty',
            'string.email': 'Please provide a valid email address',
            'any.required': 'Email is required'
        })
    });

    const { error } = schema.validate(req.body);

    if (error) {
        return res.status(400).json({
            error: error.details[0].message
        });
    }

    next();
};

const resetPasswordValidation = (req, res, next) => {
    const schema = Joi.object({
        email: Joi.string().email().lowercase().trim().required().messages({
            'string.empty': 'Email cannot be empty',
            'string.email': 'Please provide a valid email address',
            'any.required': 'Email is required'
        }),
        passwordResetCode: Joi.string().length(6).pattern(/^[0-9]+$/).required().messages({
            'string.empty': 'Password reset code cannot be empty',
            'string.length': 'Password reset code must be exactly 6 digits',
            'string.pattern.base': 'Password reset code must contain only numbers',
            'any.required': 'Password reset code is required'
        }),
        newPassword: Joi.string().min(8).max(30).required().messages({
            'string.empty': 'New password cannot be empty',
            'string.min': 'New password must be at least 8 characters long',
            'string.max': 'New password cannot exceed 30 characters',
            'any.required': 'New password is required'
        }),
        confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required().messages({
            'any.only': 'Confirm password does not match',
            'any.required': 'Confirm password is required'
        })
    });

    const { error } = schema.validate(req.body);

    if (error) {
        return res.status(400).json({
            error: error.details[0].message
        });
    }

    next();
};

const onboardingValidation = (req, res, next) => {
    const schema = Joi.object({
        phoneNumber: Joi.string().trim().pattern(/^\+?[0-9]{10,15}$/).required().messages({
            'string.empty': 'Phone number cannot be empty',
            'string.pattern.base': 'Phone number must be between 10 and 15 digits',
            'any.required': 'Phone number is required'
        }),
        gender: Joi.string().valid('Male', 'Female', 'Other').required().messages({
            'string.empty': 'Gender cannot be empty',
            'any.only': 'Gender must be Male, Female, or Other',
            'any.required': 'Gender is required'
        }),
        dateOfBirth: Joi.date().iso().less('now').required().messages({
            'date.base': 'Please provide a valid date of birth',
            'date.format': 'Date of birth must be in YYYY-MM-DD format',
            'date.less': 'Date of birth must be in the past',
            'any.required': 'Date of birth is required'
        })
    });

    const { error } = schema.validate(req.body);

    if (error) {
        return res.status(400).json({
            error: error.details[0].message
        });
    }

    next();
};

module.exports = {
    registerValidation,
    verifyEmailValidation,
    loginValidation,
    forgotPasswordValidation,
    resetPasswordValidation,
    onboardingValidation
};
