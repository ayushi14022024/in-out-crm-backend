const JoiBase = require('@hapi/joi');
const JoiDate = require("@hapi/joi-date");

const Joi = JoiBase.extend(JoiDate);
/**
 * JOI Validation Schema for Auth Route
 */
module.exports = {
	
user_help: Joi.object().keys({
	
		query: Joi
			.string()
			.trim()
			.required()
			.label("Query"),
		
         
		
	}),
	
	
};
