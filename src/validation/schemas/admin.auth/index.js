const Joi = require('@hapi/joi');
/**
 * JOI Validation Schema for Auth Route
 */
module.exports = {

    forgotPassword: Joi.object().keys({
        email: Joi.string().email().required().label('Email'),
        // app_type: Joi.string().required().label('App type'),
    }),
    forgotPasswordMobile: Joi.object().keys({
        phone_number: Joi.number().min(10).required().label('Mobile Number'),
        app_type: Joi.string().required().label('App type')
    }),
    resetPassword: Joi.object().keys({
        email: Joi.string().required().label('Email'),
        new_password: Joi.string().min(6).required().label('Password'),
        confirm_password: Joi.string()
            .valid(Joi.ref('new_password'))
            .required()
            .error(new Error('Confirm password and password must be same')),
    }),
    verifyEmail: Joi.object().keys({
        token: Joi.string().required().label('token'),
        type: Joi.string().valid('email').required().label('type'),
    }),

    verifyOTP: Joi.object().keys({
        email: Joi.string().required().label('Email'),
        otp: Joi.string().required().label('otp'),
    }),
    verifyPhone: Joi.object().keys({
        otp: Joi.string().min(5).max(5).required().label('token'),
    }),
    resendEmailVerification: Joi.object().keys({
        email: Joi.string().email().required().label('Email'),
    })
};