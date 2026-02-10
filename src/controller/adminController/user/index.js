'use strict';
const logger = require('../../../services/logger');
const log = new logger('adminUserController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const config = require('../../../config/environments');
const jwtService = require('../../../services/jwt');
const responseHelper = require('../../../services/customResponse');
const { query } = require('express');
const userDbHandler = dbService.User;

// const verificationDbHandler = dbService.Verification;
/*******************
 * PRIVATE FUNCTIONS
 ********************/
/**
 * Method to Compare password
 */
let _comparePassword = (reqPassword, userPassword) => {
    return new Promise((resolve, reject) => {
        //compare password with bcrypt method, password and hashed password both are required
        bcrypt.compare(reqPassword, userPassword, function(err, isMatch) {
            if (err) reject(err);
            resolve(isMatch);
        });
    });
};
/**
 * Method to generate jwt token
 */
let _generateUserToken = (tokenData) => {
    //create a new instance for jwt service
    let tokenService = new jwtService();
    let token = tokenService.createJwtAuthenticationToken(tokenData);
    return token;
};
/**
 * Method to generate jwt token
 */
let _generateVerificationToken = (tokenData, verification_type) => {
    //create a new instance for jwt service
    let tokenService = new jwtService();
    let token = tokenService.createJwtVerificationToken(tokenData, verification_type);
    return token;
};
/**
 * Method to update user Email verification Database
 */
// let _handleVerificationDataUpdate = async(id) => {
//     log.info('Received request for deleting verification token::', id);
//     let deletedInfo = await verificationDbHandler.deleteVerificationById(id);
//     return deletedInfo;
// };

let _encryptPassword = (password) => {
    let salt = config.bcrypt.saltValue;
    // generate a salt
    return new Promise((resolve, reject) => {
        bcrypt.genSalt(salt, function(err, salt) {
            if (err) reject(err);
            // hash the password with new salt
            bcrypt.hash(password, salt, function(err, hash) {
                if (err) reject(err);
                // override the plain password with the hashed one
                resolve(hash);
            });
        });
    });
};
/**************************
 * END OF PRIVATE FUNCTIONS
 **************************/
module.exports = {



    getAlluser: async (req, res) => {
        let responseData = {};
        try {
            const query={
                active:true
            }
            let getUserList = await userDbHandler.getUserDetailsByQuery(query, { admin_password: 0 });
            responseData.msg = "Data fetched successfully.";
            responseData.data = getUserList;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch data with error::', error);
            responseData.msg = 'failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    },

    getAllDeletedUser: async (req, res) => {
        let responseData = {};
        try {
            const query={
                deleteuser_status:true,
                active:true
            }
            let getUserList = await userDbHandler.getUserDetailsByQuery(query, { admin_password: 0 });
            responseData.msg = "Data fetched successfully.";
            responseData.data = getUserList;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch data with error::', error);
            responseData.msg = 'failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    },
    /**
     * Method to get User Profilr
     */
    getSingleUser: async(req, res) => {
        let user = req.user;
        let id = req.params._id;
        log.info('Recieved request for Employee Profile for Employee:', user);
        let responseData = {};
        try {
            let userData = await userDbHandler.getUserDetailsById(id, {user_password: 0});
            if(!userData){
                responseData.msg = `employee profile does not exist .`;
                return responseHelper.success(res, responseData);
            }
            responseData.msg = `Data Fetched Successfully .`;
            responseData.data = userData;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to get employee signup with error::', error);
            responseData.msg = 'failed to get employee login';
            return responseHelper.error(res, responseData);
        }
    },


    addUserProfile: async (req, res) => {
        try {
            const { user_email, phone_number, user_password} = req.body;
            const lowercasedEmail = user_email.toLowerCase();
    console.log(req.body);
            log.info('Received request for Employee Signup:', { user_email: lowercasedEmail, phone_number });
    
            const undeleteuserquery = { active: true };
            const deleteuserquery = { active: false };
    
            const getUserList = await userDbHandler.getUserDetailsByQuery( { user_email: lowercasedEmail,active: true });
            const DeleteUserEmail = await userDbHandler.getUserDetailsByQuery( { user_email: lowercasedEmail,active: false });
            const deletedPhoneNumber = await userDbHandler.getUserDetailsByQuery({ phone_number: phone_number.toLowerCase() ,active: false });
            const checkPhoneNumber = await userDbHandler.getUserDetailsByQuery({ phone_number: phone_number.toLowerCase(),active: true  });
            const checkEmployeeIdNumber = await userDbHandler.getUserDetailsByQuery({ userid: req.body.userid,active: true  });
            const deleteEmployeeIdNumber = await userDbHandler.getUserDetailsByQuery({ userid: req.body.userid,active: false  });
    
            console.log(getUserList, "undeleted");
            console.log(DeleteUserEmail, "deleted");
    
            // if (getUserList.length) {
            //     return responseHelper.error(res, { msg: 'Email Already Exists.' });
            // }
    
            // if (DeleteUserEmail.length) {
            //     return responseHelper.error(res, { msg: 'Employee Is Deleted By Admin But Still Exist This Email ID In Deleted Employees.' });
            // }
    
            // if (checkPhoneNumber.length) {
            //     return responseHelper.error(res, { msg: 'Phone Number Already Exists.' });
            // }
            // if (deletedPhoneNumber.length) {
            //     return responseHelper.error(res, { msg:  'Employee Is Deleted By Admin But Still This Phone Number Exist In Deleted Employees.'  });
            // }
            if (checkEmployeeIdNumber.length) {
                return responseHelper.error(res, { msg: 'Employee ID Already Exists.' });
            }
            if (deleteEmployeeIdNumber.length) {
                return responseHelper.error(res, { msg:  'Employee Is Deleted By Admin But Still This Employee Id Exist In Deleted Employees.'  });
            }

    console.log(req.body.cost);
            const submitData = {
                userid: req.body.userid,
                user_name: req.body.user_name,
                user_email: lowercasedEmail,
                phone_number: phone_number,
                user_password: user_password,
                address: {
                    street:  req.body.street,
                    city:  req.body.city,
                    // district:  req.body.district,
                    state:  req.body.state,
                    pin:  req.body.pin,
                    country:  req.body.country,
                },
                cost:req.body.cost,
                user_showpassword:req.body.user_password
            };

            const newUser = await userDbHandler.createUser(submitData);
    
            if (!newUser) {
                return responseHelper.error(res, { msg: 'Some error' });
            }
    
            log.info('Employee created in the database collection', newUser);
            return responseHelper.success(res, { msg: 'Employee created successfully!' });
        } catch (error) {
            log.error('Failed to create employee with error:', error);
            return responseHelper.error(res, { msg: 'Failed to create employee' });
        }
    },
    
    
    /**
     *  Method to update Profile
     */
    updateUserProfile: async(req, res) => {
        let reqObj = req.body; 
        console.log(reqObj,"body..........");
        let user = req.user;
        let id = req.params._id;
        log.info('Recieved request for Employee Profile update:', reqObj);
        let responseData = {};
        try {
            // let userData = await userDbHandler.getUserDetailsById(id, {user_password: 0});
            let userData = await userDbHandler.getUserDetailsById(id);
            
            if (!userData) {
                responseData.msg = 'Invalid Employee.';
                return responseHelper.error(res, responseData);
            }
        
            let checkPhoneNumber = await userDbHandler.getUserDetailsByQuery({ phone_number: reqObj.phone_number });
            let checkUsername = await userDbHandler.getUserDetailsByQuery({ user_name: reqObj.user_name });
            let checkEmployeeId = await userDbHandler.getUserDetailsByQuery({ userid: reqObj.userid });
            // if (checkPhoneNumber.length && checkPhoneNumber[0]._id != id) {
            //     responseData.msg = 'Phone Number Already Exist .';
            //     return responseHelper.error(res, responseData);
            // }
            // if (checkUsername.length && checkUsername[0]._id != id) {
            //     responseData.msg = 'Employee Name Already Exist .';
            //     return responseHelper.error(res, responseData);
            // }
          if (checkEmployeeId.length && checkEmployeeId[0]._id != id) {
                responseData.msg = 'Employee ID Already Exist .';
                return responseHelper.error(res, responseData);
            }
            let encryptedPassword = await _encryptPassword(req.body.user_password);
          
           if (req.body.user_password.length==0) {
            let updatedObj = {
                userid: reqObj.userid,
                user_name: reqObj.user_name,
                user_email: reqObj.user_email,
                phone_number: reqObj.phone_number,
                cost:req.body.cost,
                address: {
                    street: reqObj.street,
                    city: reqObj.city,
                    // district: reqObj.district,
                    state: reqObj.state,
                    pin: reqObj.pin,
                    country: reqObj.country,
                }
            }


            console.log(updatedObj,"updatedObj user...........");
            let updateProfile = await userDbHandler.updateUserDetailsById(id, updatedObj);
            responseData.msg = `Employee updated sucessfully.`;
            return responseHelper.success(res, responseData);
           }
          
           if ( req.body.user_password.length!==0) {
            let updatedObj = {
                userid: reqObj.userid,
                user_name: reqObj.user_name,
                user_email: reqObj.user_email,
                phone_number: reqObj.phone_number,
                cost:req.body.cost,
                address: {
                    street: reqObj.street,
                    city: reqObj.city,
                    // district: reqObj.district,
                    state: reqObj.state,
                    pin: reqObj.pin,
                    country: reqObj.country,
                },
                user_password:encryptedPassword,
                user_showpassword:req.body.user_password
            }


            console.log(updatedObj,"updatedObj user...........");
            let updateProfile = await userDbHandler.updateUserDetailsById(id, updatedObj);
            responseData.msg = `Employee updated sucessfully.`;
            return responseHelper.success(res, responseData);
           }



          
        } catch (error) {
            log.error('failed to get Employee create with error::', error);
            responseData.msg = 'failed to update Employee ';
            return responseHelper.error(res, responseData);
        }
    },

    deleteUserAccount : async (req,res) =>{
        let user = req.user;
        let id = req.params._id;
        log.info('Recieved request for Delete Account:', req.user);
        let responseData = {};
        try {
            let userData = await userDbHandler.getUserDetailsById(id);
           
            if(!userData) {
                responseData.msg = `Employee account does not exist.`;
                return responseHelper.error(res, responseData);
            }

            let updatedObj = {
                deleteuser_status: true
            } 
             await userDbHandler.updateUserDetailsById(id, updatedObj);
    
            responseData.msg = ` Employee Account InActive sucessfully.`;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to update with error::', error);
            responseData.msg = 'failed to update data';
            return responseHelper.error(res, responseData);
        }
    },
    restoreUserAccount : async (req,res) =>{
        let user = req.user;
        let id = req.params._id;
        log.info('Recieved request for Delete Account:', req.user);
        let responseData = {};
        try {
            let userData = await userDbHandler.getUserDetailsById(id);
           
            if(!userData) {
                responseData.msg = `Employee account does not exist.`;
                return responseHelper.error(res, responseData);
            }

            let updatedObj = {
                deleteuser_status: false
            }
             await userDbHandler.updateUserDetailsById(id, updatedObj);
    
            responseData.msg = ` Employee Account Active sucessfully.`;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to update with error::', error);
            responseData.msg = 'failed to update data';
            return responseHelper.error(res, responseData);
        }
    }
};