const JoiBase = require('@hapi/joi');
const JoiDate = require("@hapi/joi-date");

const Joi = JoiBase.extend(JoiDate);
/**
 * JOI Validation Schema for Auth Route
 */
module.exports = {
	
	add_servicedata: Joi.object().keys({
		name: Joi
			.string()
			.trim()
			.required()
			.label("Name"),
		
		// price: Joi
		// 	.string()
		// 	.required()
		// 	.label('Price'),
            service_number: Joi.string().required().label('Service Number'),
		
	}),
	update_servicedata: Joi.object().keys({
		name: Joi
			.string()
			.trim()
            .required()
			.label("Name"),
		
            // price: Joi
			// .string()
			// .required()
			// .label('Price'),
            service_number: Joi
        .string()
      
        .required()
        .label('Service Number'),
	})
	
};
