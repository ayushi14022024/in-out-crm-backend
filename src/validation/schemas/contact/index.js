const JoiBase = require('@hapi/joi');
const JoiDate = require("@hapi/joi-date");

const Joi = JoiBase.extend(JoiDate);
/**
 * JOI Validation Schema for Auth Route
 */
module.exports = {
	
	add_contact: Joi.object().keys({
	
		designation: Joi
		.string()
		.trim()
		.required()
		.label("Designation"),
		name: Joi
			.string()
			.trim()
			.required()
			.label("Name"),
		
		email: Joi
			.string()
			.trim()
			.required()
			.label('Email'),
        phone_number: Joi.string().min(6).max(16).required().label('Phone Number'),
		
	}),
	update_contact: Joi.object().keys({
		designation: Joi
		.string()
		.trim()
		.required()
		.label("Designation"),
		name: Joi
			.string()
			.trim()
            .required()
			.label("Name"),
		
		email: Joi
			.string()
			.trim()
            .required()
			.label('Email'),
            phone_number: Joi.string().min(6).max(16).required().label('Phone Number'),
	})
	
};
