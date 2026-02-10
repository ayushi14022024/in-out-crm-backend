const JoiBase = require("@hapi/joi");
const JoiDate = require("@hapi/joi-date");

const Joi = JoiBase.extend(JoiDate);
/**
 * JOI Validation Schema for Profile Route
 */

module.exports = {
 
  add_userjobdetail: Joi.object().keys({
    user_id:Joi.string().optional().label('Employee'),
    user_in_time: Joi.string().required().label('Punch In Time'),
    user_in_date:Joi.string().required().label('Punch In Date'),
    in_time_job_location: Joi.string().required().label('Punch In Location'),
    job_id:Joi.string().optional().label('Property '),
    service_id: Joi.string().optional().label('Service '),
    user_out_time: Joi.string().allow("").optional().label('Punch Out Time'),
    user_out_date:Joi.string().allow("").optional().label('Punch Out Date'),
    out_time_job_location: Joi.string().allow("").optional().label('Punch Out Location')
}),
  update_userjobdetail: Joi.object().keys({
   
    user_id:Joi.string().required().label('Employee'),
    user_in_time: Joi.string().required().label('Punch In Time'),
    user_in_date:Joi.string().required().label('Punch In Date'),
    in_time_job_location: Joi.string().required().label('Punch In Location'),
    job_id:Joi.string().required().label('Property '),
    service_id: Joi.string().required().label('Service '),
    user_out_time: Joi.string().required().label('Punch Out Time'),
    user_out_date:Joi.string().required().label('Punch Out Date'),
    out_time_job_location: Joi.string().required().label('Punch Out Location')
  }), 
user_In_Punchdetail: Joi.object().keys({
 // user_id:Joi.string().required().label('User ID'),
    user_in_time: Joi.string().required().label('Punch In Time'),
    user_in_date:Joi.string().required().label('Punch In Date'),
    in_time_job_location: Joi.string().required().label('Punch In Location'),
   job_id:Joi.string().optional().label('Property Id'),
    service_id: Joi.string().optional().label('Service Id'),
}),

user_Out_Punchdetail: Joi.object().keys({
  user_out_time: Joi.string().required().label('Out Time'),
  user_out_date:Joi.string().required().label('Out Date'),
  out_time_job_location: Joi.string().required().label('Out Time Location')
}), 
};
