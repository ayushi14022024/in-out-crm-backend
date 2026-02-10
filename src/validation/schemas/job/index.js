const JoiBase = require("@hapi/joi");
const JoiDate = require("@hapi/joi-date");

const Joi = JoiBase.extend(JoiDate);
const serviceSchema = Joi.object({
 
  price: Joi.string().allow("").optional().label('Price'),
  service_id: Joi.string().required().label('Service'),
 

});
/**
 * JOI Validation Schema for Profile Route
 */

module.exports = {
 
  add_job: Joi.object().keys({
    client_name: Joi.string().trim().min(3).required().label(" Client Name"),
    client_phone_number: Joi.string().min(6).max(16).required().label('Phone Number'),
    client_email: Joi.string().required().label('Email'),
    address: Joi.string().trim().required().label("Adress"),
    property_name: Joi.string().required().label('Property'),
    zone: Joi.string().allow("").optional().label('Zone'),
    color: Joi.string().allow("").optional().label('color'),
    services: Joi.array()
    .items(serviceSchema)
    .unique((a, b) => a.service_id === b.service_id)
    .min(1)
    .required()
    .label('Service and Price Detail')
    .messages({
      'array.min': 'At least one Service with Price is required',
      'array.unique': 'Service Name must be unique',
    }),
   
}),
  update_job: Joi.object().keys({
   
    client_name:Joi.string().trim().min(3).required().label(" Client Name"),
    client_phone_number: Joi.string().min(6).max(16).required().label('Phone Number'),
    // customer_email: Joi.string().required().label('Email'),
    address: Joi.string().trim().optional().label("Address"),
    property_name: Joi.string().required().label('Property'),
    zone: Joi.string().allow("").optional().label('Zone'),
    color: Joi.string().allow("").optional().label('Color'),
    services: Joi.array()
    .items(serviceSchema)
    .unique((a, b) => a.service_id === b.service_id)
    .min(1)
    .required()
    .label('Service and Price Detail')
    .messages({
      'array.min': 'At least one Service with Price is required',
      'array.unique': 'Service Name must be unique',
    }),
  }),
  
};
