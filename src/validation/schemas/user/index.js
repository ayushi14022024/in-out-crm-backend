const JoiBase = require("@hapi/joi");
const JoiDate = require("@hapi/joi-date");

const Joi = JoiBase.extend(JoiDate);
/**
 * JOI Validation Schema for Profile Route
 */
const number_validation = /^[0-9]*$/;
const float_number_validation = /^[0-9.]*$/;
module.exports = {
  updateProfile: Joi.object().keys({
    // first_name: Joi.string().trim().min(3).required().label("First Name"),
    // last_name: Joi.string().trim().min(3).required().label("Last Name"),
    user_name: Joi.string().trim().min(3).required().label("User Name"),
    phone_number: Joi.string().min(10).required().label("Phone Number"),
    // user_email: Joi.string().required().label('Email'),
  }),
  changePassword: Joi.object().keys({
    old_password: Joi.string().required().label("Old Password"),
    new_password: Joi.string().required().label("New Password"),
    confirm_password: Joi.string()
            .valid(Joi.ref('new_password'))
            .required()
            .error(new Error('Confirm password and new password must be same'))
  }),
  addProfilebyAdmin: Joi.object().keys({
    userid:Joi.string().required().label('Employee Id'),
    user_name: Joi.string().min(3).max(16).required().regex(/^[0-9A-Za-z\s!"#$%&'()*+,-./:;<=>?@[\\\]^_`{|}~]+$/).error(new Error('UserName must be minimum of 6 character and maximum of 16 characters long !')),
   // user_name: Joi.string().required().regex(/^[a-zA-Z. ]*$/).error(new Error('Username should not contain any special characters and numbers!')),
    phone_number:Joi.string().min(6).max(16).required().label('Phone Number'),
    user_email: Joi.string().required().label('Email'),
    // user_role: Joi.string().required().label('Role'),
    user_password: Joi.string().min(6).required().label('Password'),
    confirm_password: Joi.string()
        .valid(Joi.ref('user_password'))
        .required()
        .error(new Error('Confirm password and password must be same')),
       
          street: Joi.string().allow("").optional().label("Street"),
          // landmark:Joi.string().trim().optional().label("Landmark"),
          city: Joi.string().allow("").optional().label("City"),
          // district: Joi.string().trim().optional().label("District"),
          state: Joi.string().allow("").optional().label("State"),
          pin: Joi.string().allow("").optional().label("Pin"),
          country: Joi.string().allow("").optional().label("Country"),

    cost: Joi.string().required().label('Cost'),
   
}),
  updateProfilebyAdmin: Joi.object().keys({
    userid:Joi.string().required().label('Employee Id'),
    user_name: Joi.string().min(3).required().label("User Name"),
    phone_number:Joi.string().min(6).max(16).required().label('Phone Number'),
    user_email: Joi.string().required().label('Email'),
      street: Joi.string().allow("").optional().label("Street"),
      // landmark:Joi.string().trim().optional().label("Landmark"),
      city: Joi.string().allow("").optional().label("City"),
      // district: Joi.string().trim().optional().label("District"),
      state: Joi.string().allow("").optional().label("State"),
      pin: Joi.string().allow("").optional().label("Pin"),
      country: Joi.string().allow("").optional().label("Country"),

    cost: Joi.string().required().label('Cost'),
    user_password: Joi.string().allow("").optional().min(6).label('Password'),
  }),
  
  user_deleteAccount: Joi.object().keys({
    active: Joi.boolean().required().label("Active Status"),
    
  }),
};
