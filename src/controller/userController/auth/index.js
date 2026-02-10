'use strict';
const logger = require('../../../services/logger');
const log = new logger('AuthController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const config = require('../../../config/environments');
const jwtService = require('../../../services/jwt');
const emailService = require('../../../services/sendEmail');
const socialLoginService = require('../../../services/socialLogin');
const responseHelper = require('../../../services/customResponse');
const templates = require('../../../utils/templates/template');
const userDbHandler = dbService.User;
const verificationDbHandler = dbService.Verification;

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

let _compareOTP = (otpCode, otp) => {
    if(otpCode === otp) return true;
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
let _handleVerificationDataUpdate = async(id) => {
    log.info('Received request for deleting verification token::', id);
    let deletedInfo = await verificationDbHandler.deleteVerificationById(id);
    return deletedInfo;
};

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
    /**
     * Method to handle user login
     */
    login: async(req, res) => {
        let reqObj = req.body;
        let isVerificationDataExists = false;
        log.info('Recieved request for Employee Login:', reqObj);
        let responseData = {};
        try {
            let query = {
                userid: reqObj.userid
            }
            let getUser = await userDbHandler.getUserDetailsByQuery(query);
            if (getUser[0].active==false) {
                responseData.msg = "Employee is Deleted ,you can't login ";
                return responseHelper.error(res, responseData);
            }
            if (getUser[0].deleteuser_status==true) {
                responseData.msg = "Employee is Inactive by admin ,you can't login ";
                return responseHelper.error(res, responseData);
            }
            log.info(" LOGGEDIN USER :: ",getUser)
            if (!getUser.length) {
                responseData.msg = "Invalid Credentials.";
                return responseHelper.error(res, responseData);
            }
            let checkPassword = await _comparePassword(reqObj.user_password, getUser[0].user_password);
            if (!checkPassword) {
                responseData.msg = "Invalid Credentials.";
                return responseHelper.error(res, responseData);
            }

            // check user"email is verified or not  
            // if (!getUser[0].user_email_verified) {

            // //patch token data obj
            // let tokenData = {
            //     user_email : getUser[0].user_email,
            //     name: getUser[0].user_name
            // };

            // const verificationType = 'email';

            // //generate email verification token
            // let emailVerificationToken = _generateVerificationToken(tokenData,verificationType);
            
            // //send verification email after user successfully created
            // //patch email verification templateBody
            // const otpCode = Math.floor(100000 + Math.random() * 900000);

            // let templateBody = {
            //     type: verificationType,
            //     token: emailVerificationToken,
            //     name: getUser[0].user_name,
            //     otp: otpCode
            // };
            // let emailBody = {
            //     recipientsAddress: getUser[0].user_email,
            //     subject: 'OTP  verification',
            //     body: templates.otpVerification(templateBody)
            // };
            // let emailInfo = await emailService.sendEmail(emailBody);
            // if(emailInfo) {
            //     log.info('email verification mail sent successfully',emailInfo);
            
            // //check if user already have otp  data in verification collection
            // let otpQuery = {
            //     user_id: getUser[0]._id,
            //     verification_type: verificationType
            // };

            // let otpInfo = await verificationDbHandler.getVerificationDetailsByQuery(otpQuery);

            // if (otpInfo.length==0) {
            //     let emailObj = {
            //         token : emailVerificationToken,
            //         user_id : getUser[0]._id,
            //         user_email: getUser[0].user_email,
            //         verification_type: verificationType,
            //         otp: otpCode

            //     };
            //     let newEmailVerification = await verificationDbHandler.createVerification(emailObj);
            //     log.info('otp verification token create in the db', newEmailVerification);
              
            // }
            // if (otpInfo.length){
            //     isVerificationDataExists = true;
            //     let updateOtpVerificationObj = {
            //         otp: otpCode,
            //         attempts: otpInfo[0].attempts + 1
            //     };
            //     let updateQuery = {
            //         _id: otpInfo[0]._id,
            //     };
            //     let option = {
            //         upsert: false
            //     };

            //     let updatedVerificationData = await verificationDbHandler.updateVerificationByQuery(updateQuery, updateOtpVerificationObj, option);
            //     log.info('otp verification token updated in the db', updatedVerificationData);
            // }

            // responseData.msg = 'your account has not been verified yet! Please verify your account , otp is send into your email .';
        
            //     return responseHelper.success(res,responseData);
            // }
                
            // }

            let tokenData = {
                sub: getUser[0]._id,
                user_email: getUser[0].user_email,
                user_name: getUser[0].user_name
            };
            let token = _generateUserToken(tokenData);
            let returnResponse = {
                user_id: getUser[0]._id,
                user_name: getUser[0].user_name,
                user_email: getUser[0].user_email,
                address: getUser[0].address,
                userid:getUser[0].userid,
                // email_verify: getUser[0].user_email_verified,
                token: token
            }
            responseData.msg = `Welcome ${getUser[0].user_name} .`;
            responseData.data = returnResponse;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to get Employee signup with error::', error);
            responseData.msg = 'Invalid Employee ID ';
            return responseHelper.error(res, responseData);
        }
    },
    /**
     * Method to handle user signup
     */
    // signup: async(req, res) => {
    //     let reqObj = req.body;
    //     let user_email = (reqObj.user_email).toLowerCase();
    //     log.info('Recieved request for User Signup:', reqObj);
    //     let responseData = {};
    //     try {

    //         let checkEmail = await userDbHandler.getUserDetailsByQuery({user_email: user_email});
    //         let checkPhoneNumber = await userDbHandler.getUserDetailsByQuery({ phone_number: reqObj.phone_number });
    //         let checkUsername = await userDbHandler.getUserDetailsByQuery({ user_name: reqObj.user_name });
    //         // log.info('Check Email',checkEmail[0]._id);

    //         if (checkEmail.length) {
    //             responseData.msg = 'Email Already Exist .';
    //             return responseHelper.error(res, responseData);
    //         }
    //         if (checkPhoneNumber.length) {
    //             responseData.msg = 'Phone Number Already Exist .';
    //             return responseHelper.error(res, responseData);
    //         }
    //         if (checkUsername.length) {
    //             responseData.msg = 'User Name Already Exist .';
    //             return responseHelper.error(res, responseData);
    //         }
    //         let submitData = {
    //             user_name       : reqObj.user_name,
    //             user_email      : user_email,
    //             phone_number    : reqObj.phone_number,
    //             user_password   : reqObj.user_password,
    //         }
    //         let newUser = await userDbHandler.createUser(submitData);
    //         log.info('User created in the database collection',newUser);
    //         //patch token data obj
    //         let tokenData = {
    //             user_email : newUser.user_email,
    //             name: newUser.user_name
    //         };
    //         let verificationType = 'email';
    //         //generate email verification token
    //         let emailVerificationToken = _generateVerificationToken(tokenData,verificationType);
    //         //send verification email after user successfully created
    //         //patch email verification templateBody
    //         const otpCode = Math.floor(100000 + Math.random() * 900000);

    //         let templateBody = {
    //             type: verificationType,
    //             token: emailVerificationToken,
    //             name: newUser.user_name,
    //             otp: otpCode
    //         };
    //         let emailBody = {
    //             recipientsAddress: newUser.user_email,
    //             subject: 'Email verification OTP',
    //             body: templates.otpVerification(templateBody)
    //         };
    //         let emailInfo = await emailService.sendEmail(emailBody);
    //         if(emailInfo) {
    //             log.info('email verification mail sent successfully',emailInfo);
    //             let emailObj = {
    //                 token : emailVerificationToken,
    //                 user_id : newUser._id,
    //                 user_email: newUser.user_email,
    //                 verification_type: verificationType,
    //                 otp: otpCode

    //             };
    //             let newEmailVerification = await verificationDbHandler.createVerification(emailObj);
    //             log.info('new email verification entry created successfully in the database',newEmailVerification);
    //             responseData.msg = 'your account has been created successfully! Please verify your email.';
    //             // responseData.data = {token:mobileverificationtoken, type:'mobile'};
    //             return responseHelper.success(res,responseData);
    //         }
    //         // let saveData = await userDbHandler.createUser(reqObj);
    //         // responseData.msg = "Data Saved Successfully.";
    //         // return responseHelper.success(res, responseData);
    //     } catch (error) {
    //         log.error('failed to get user signup with error::', error);
    //         responseData.msg = 'failed to create user';
    //         return responseHelper.error(res, responseData);
    //     }
    // },
    /**
     * Method to handle social login
     */
    // socialLogin: async(req, res) => {
    //     let reqObj = req.body;
    //     log.info('Recieved request for User social login:', reqObj);
    //     let type = reqObj.type;
    //     let accessToken = reqObj.access_token;
    //     let responseData = {};
    //     try {
    //             let query = {
    //                 access_token: accessToken,
    //                 login_way: type
    //             };
    //             let userData = await userDbHandler.getUserDetailsByQuery(query);
    //             if (userData.length) {
    //                 let tokenData = {
    //                     sub: userData[0]._id,
    //                     user_email: userData[0].user_email,
    //                     user_name: userData[0].user_name
    //                 };
    //                 let token = _generateUserToken(tokenData);
    //                 let returnResponse = {
    //                     user_id: userData[0]._id,
    //                     user_name: userData[0].user_name,
    //                     user_email: userData[0].user_email,
    //                     email_verify: userData[0].user_email_verified,
    //                     token: token
    //                 }
    //                 userData[0].device_token = reqObj.device_token;
    //                 await userData[0].save();
    //                 responseData.msg = `Welcome ${userData[0].user_name} .`;
    //                 responseData.data = returnResponse;
    //                 return responseHelper.success(res, responseData);
    //             }
    //             let checkEmail = await userDbHandler.getUserDetailsByQuery({user_email: reqObj.user_email});
    //             if (checkEmail.length) {
    //                 let updateObj = {
    //                     access_token: accessToken,
    //                     login_way: type,
    //                     device_type: reqObj.device_type,
    //                     device_token: reqObj.device_token,
    //                     email_verify: true
    //                 };
    //                 await userDbHandler.updateUserDetailsById(checkEmail[0], updateObj);
    //                 let tokenData = {
    //                     sub: checkEmail[0]._id,
    //                     user_email: checkEmail[0].user_email,
    //                     user_name: checkEmail[0].user_name
    //                 };
    //                 let token = _generateUserToken(tokenData);
    //                 let returnResponse = {
    //                     user_id: checkEmail[0]._id,
    //                     user_name: checkEmail[0].user_name,
    //                     user_email: checkEmail[0].user_email,
    //                     email_verify: checkEmail[0].user_email_verified,
    //                     token: token
    //                 }
    //                 responseData.msg = `Welcome ${checkEmail[0].user_name} .`;
    //                 responseData.data = returnResponse;
    //                 return responseHelper.success(res, responseData);
    //             }
    //             let saveResponse = {
    //                 access_token: accessToken,
    //                 login_way: type,
    //                 device_type: reqObj.device_type,
    //                 device_token: reqObj.device_token,
    //                 first_name: reqObj.first_name,
    //                 last_name: reqObj.last_name,
    //                 user_email: reqObj.user_email,
    //                 email_verify: true
    //             };
    //             let newUser = await userDbHandler.createUser(saveResponse);

    //             let tokenData = {
    //                 sub: newUser._id,
    //                 user_email: newUser.user_email,
    //                 user_name: newUser.user_name
    //             };
    //             let token = _generateUserToken(tokenData);
    //             let returnResponse = {
    //                 user_id: newUser._id,
    //                 user_name: newUser.user_name,
    //                 user_email: newUser.user_email,
    //                 email_verify: newUser.user_email_verified,
    //                 token: token
    //             }
    //             responseData.msg = `Welcome ${newUser.user_name} .`;
    //             responseData.data = returnResponse;
    //             return responseHelper.success(res, responseData);
    //         } catch (error) {
    //             log.error('failed to get user social login with error::', error);
    //             responseData.msg = 'failed to get user login';
    //             return responseHelper.error(res, responseData);
    //         }
    // },
    // socialLogin: async(req, res) => {
    //     let reqBody = req.body;
    //     log.info('Recieved request for User social login:', reqBody);
    //     let type = reqBody.type;
    //     let accessToken = reqBody.access_token;
    //     let responseData = {};
    //     try {
    //         if (type === 'facebook') {
    //             const facebookUser = await socialLoginService.facebook(accessToken);
    //             if (!Object.keys(facebookUser).length) {
    //                 log.error('failed to authenticate user for facebook login::', facebookUser);
    //                 responseData.msg = 'failed to authenticate login token';
    //                 return responseHelper.error(res, responseData);
    //             }
    //             log.info('user authenticated for facebook login::', facebookUser);
    //             let query = {
    //                 user_email: facebookUser.email,
    //                 facebook_id: facebookUser.id,
    //                 login_way: 'facebook'
    //             };
    //             let userData = await userDbHandler.getUserDetailsByQuery(query);
    //             if (userData.length) {
    //                 //user already present in the database, return the jwt token
    //                 //patch token data obj
    //                 let tokenData = {
    //                     user_name: userData[0].user_name,
    //                     sub: userData[0]._id,
    //                     user_email: userData[0].user_email
    //                 };
    //                 //generate jwt token with the token obj
    //                 let jwtToken = _generateUserToken(tokenData);
    //                 log.info('User facebook login found', userData);
    //                 //update the response Data
    //                 responseData.msg = `Welcome ${userData[0].user_name}`;
    //                 responseData.data = { authToken: jwtToken, user_verified: userData[0].user_verified, user_email: userData[0].user_email, user_avatar: userData[0].user_avatar };
    //                 return responseHelper.success(res, responseData);
    //             }
    //             //create a new user in the db
    //             let newUserObj = {
    //                 user_name: facebookUser.name,
    //                 user_email: facebookUser.email,
    //                 user_password: facebookUser.id,
    //                 user_verified: facebookUser.email_verified,
    //                 facebook_id: facebookUser.id,
    //                 login_way: 'facebook'
    //             };
    //             let newUser = await userDbHandler.createUser(newUserObj);
    //             log.info('new user entry created in the database::', newUser);
    //             //create a new jwt token and return
    //             //patch token data obj
    //             let tokenData = {
    //                 user_name: newUser.user_name,
    //                 sub: newUser._id,
    //                 user_email: newUser.user_email
    //             };
    //             //generate jwt token with the token obj
    //             let jwtToken = _generateUserToken(tokenData);
    //             //update the response Data
    //             responseData.msg = `Welcome ${newUser.user_name}`;
    //             responseData.data = { authToken: jwtToken, user_verified: newUser.user_verified, user_email: newUser.user_email, user_avatar: newUser.user_avatar };
    //             return responseHelper.success(res, responseData);
    //         }
    //         if (type === 'google') {
    //             const googleUser = await socialLoginService.google(accessToken);
    //             if (!Object.keys(googleUser).length) {
    //                 log.error('failed to authenticate user for google login::', googleUser);
    //                 responseData.msg = 'failed to authenticate user login';
    //                 return responseHelper.error(res, responseData);
    //             }
    //             log.info('user authenticated for google login::', googleUser);
    //             let query = {
    //                 user_email: googleUser.email,
    //                 google_id: googleUser.id,
    //                 login_way: 'google'
    //             };
    //             let userData = await userDbHandler.getUserDetailsByQuery(query);
    //             if (userData.length) {
    //                 //user already present in the database, return the jwt token
    //                 //patch token data obj
    //                 let tokenData = {
    //                     user_name: userData[0].user_name,
    //                     sub: userData[0]._id,
    //                     user_email: userData[0].user_email
    //                 };
    //                 //generate jwt token with the token obj
    //                 let jwtToken = _generateUserToken(tokenData);
    //                 log.info('User google login found', userData);
    //                 //update the response Data
    //                 responseData.msg = `Welcome ${userData[0].user_name}`;
    //                 responseData.data = { authToken: jwtToken, user_verified: userData[0].user_verified, user_email: userData[0].user_email, user_avatar: userData[0].user_avatar };
    //                 return responseHelper.success(res, responseData);
    //             }
    //             //create a new user in the db
    //             let newUserObj = {
    //                 user_name: googleUser.name,
    //                 user_email: googleUser.email,
    //                 user_password: googleUser.id,
    //                 user_verified: googleUser.email_verified,
    //                 google_id: googleUser.id,
    //                 login_way: 'google'
    //             };
    //             let newUser = await userDbHandler.createUser(newUserObj);
    //             log.info('new user entry created in the database::', newUser);
    //             //create a new jwt token and return
    //             //patch token data obj
    //             let tokenData = {
    //                 user_name: newUser.user_name,
    //                 sub: newUser._id,
    //                 user_email: newUser.user_email
    //             };
    //             //generate jwt token with the token obj
    //             let jwtToken = _generateUserToken(tokenData);
    //             //update the response Data
    //             responseData.msg = `Welcome ${newUser.user_name}`;
    //             responseData.data = { authToken: jwtToken, user_verified: newUser.user_verified, user_email: newUser.user_email, user_avatar: newUser.user_avatar };
    //             return responseHelper.success(res, responseData);
    //         }
    //     } catch (error) {
    //         log.error('failed to get user social login with error::', error);
    //         responseData.msg = 'failed to get user login';
    //         return responseHelper.error(res, responseData);
    //     }
    // },
    /**
     * Method to handle forgot password by mobile
     */
    
    // forgotPasswordMobile: async(req, res) => {
    //     let reqBody = req.body;
    //     log.info('Recieved request for User forgot password:', reqBody);
    //     let user_email = reqBody.user_email;
    //     let responseData = {};
    //     let isVerificationDataExists = false;
    //     try {
    //         let query = {
    //             user_email: user_email,
    //             login_way: 'local'
    //         };
    //         let userData = await userDbHandler.getUserDetailsByQuery(query);
    //         if (!userData.length) {
    //             log.error('user email doesnot exist for forget password request');
    //             responseData.msg = 'User is not registered with us please register your self';
    //             return responseHelper.error(res, responseData);
    //         }
    //         let tokenData = {
    //             user_email: userData[0].user_email
    //         };
    //         let verificationType = 'password';
    //         //generate password verification token
    //         let passwordResetToken = _generateVerificationToken(tokenData, verificationType);
    //         //check if user already have forgot password request data in verification collection
    //         let passwordQuery = {
    //             user_id: userData[0]._id,
    //             verification_type: verificationType
    //         };
    //         let passwordTokenInfo = await verificationDbHandler.getVerificationDetailsByQuery(passwordQuery);
    //         //if password verification data found update it with new token, else create new entry
    //         if (passwordTokenInfo.length) {
    //             isVerificationDataExists = true;
    //             let updatePasswordVerificationObj = {
    //                 token: passwordResetToken,
    //                 attempts: passwordTokenInfo[0].attempts + 1
    //             };
    //             let updateQuery = {
    //                 _id: passwordTokenInfo[0]._id,
    //             };
    //             let option = {
    //                 upsert: false
    //             };
    //             let updatedVerificationData = await verificationDbHandler.updateVerificationByQuery(updateQuery, updatePasswordVerificationObj, option);
    //             log.info('password verification token updated in the db', updatedVerificationData);
    //         }
    //         //patch email verification templateBody
    //         let templateBody = {
    //             type: verificationType,
    //             token: passwordResetToken
    //         };
    //         let emailBody = {
    //             recipientsAddress: userData[0].user_email,
    //             subject: 'A link to change you password',
    //             body: templates.passwordReset(templateBody)
    //         };
    //         // let emailInfo = await emailService.sendEmail(emailBody);
    //         if (!isVerificationDataExists) {
    //             // log.info('password reset mail sent successfully', emailInfo);
    //             let passwordResetObj = {
    //                 token: passwordResetToken,
    //                 user_id: userData[0]._id,
    //                 verification_type: verificationType
    //             };
    //             let newPasswordVerification = await verificationDbHandler.createVerification(passwordResetObj);
    //             log.info('new forgot password entry created successfully in the database', newPasswordVerification);
    //         }
    //         responseData.msg = 'Email validated';
    //         responseData.data = templateBody;
    //         return responseHelper.success(res, responseData);
    //     } catch (error) {
    //         log.error('failed to process forget password request with error::', error);
    //         responseData.msg = 'failed to process forget password request';
    //         return responseHelper.error(res, responseData);
    //     }
    // },

    /**
     * Method for forgot password by email
     * */
    forgotPassword: async(req, res) => {
        let reqBody = req.body;
        log.info('Recieved request for Employee forgot password:', reqBody);
        let userid = reqBody.userid;
        // let appType = reqBody.app_type;
        let responseData = {};
        let isVerificationDataExists = false;
        try {
            let query = {
                userid: userid,
                login_way: 'local'
            };
            const userData = await userDbHandler.getUserDetailsByQuery(query);
            if (!userData.length) {
                log.error('employee  does not exist for forget password request');
                responseData.msg = 'Employee is not registered with us please register your self';
                return responseHelper.error(res, responseData);
            }
          
            let verificationType = 'email';
            const otpCode = Math.floor(100000 + Math.random() * 900000);

            let templateBody = {
                type: verificationType,
                name: userData[0].user_name,
                otp: otpCode
            };
            let emailBody = {
                recipientsAddress: userData[0].user_email,
                subject: 'OTP to change password',
                body: templates.otpVerification(templateBody)
            };
            let otpEmail = await emailService.sendEmail(emailBody);

            //check if user already have forgot password request data in verification collection
            let otpQuery = {
                user_id: userData[0]._id,
                verification_type: verificationType
            };

            let otpInfo = await verificationDbHandler.getVerificationDetailsByQuery(otpQuery);
            let tokenData = {
                user_email: userData[0].user_email
            };
            let passwordResetToken = _generateVerificationToken(tokenData, verificationType);

            //if password verification data found update it with new token, else create new entry
            if (otpInfo.length) {
                isVerificationDataExists = true;
                let updateOtpVerificationObj = {
                    token: passwordResetToken,
                    otp: otpCode,
                    attempts: otpInfo[0].attempts + 1
                };
                let updateQuery = {
                    _id: otpInfo[0]._id,
                };
                let option = {
                    upsert: false
                };
                let updatedVerificationData = await verificationDbHandler.updateVerificationByQuery(updateQuery, updateOtpVerificationObj, option);
                log.info('otp verification token updated in the db', updatedVerificationData);
            }
            if (otpEmail && !isVerificationDataExists) {
                log.info('new forgot password entry created successfully in the database');
            }
            responseData.msg = 'Otp Sent successfully for password reset please check your mail';
            responseData.data = { token: passwordResetToken, type: 'password' }
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to process forget password request with error::', error);
            responseData.msg = 'failed to process forget password request';
            return responseHelper.error(res, responseData);
        }
    },

    // verifyOtpForPassword: async(req, res) => {
    //     let reQuery = req.query;
    //     let mobileTokenInfo = reQuery.token;
    //     let reqBody = req.body;
    //     log.info('Received request for email verification ::', mobileTokenInfo);
    //     let responseData = {};
    //     try {
    //         let query = {
    //             token: mobileTokenInfo,
    //             verification_type: 'password',
    //             otp: reqBody.otp
    //         };
    //         let mobileInfo = await verificationDbHandler.getVerificationDetailsByQuery(query);
    //         if (!mobileInfo.length) {
    //             responseData.msg = 'Invalid mobile verification request or token expired or wrong otp';
    //             return responseHelper.error(res, responseData);
    //         }
    //         //update user email verification status
    //         let userId = mobileInfo[0].user_id;
    //         let updateObj = {
    //             user_phone_verified: true
    //         };
    //         let updatedUser = await userDbHandler.updateUserDetailsById(userId, updateObj);
    //         if (!updatedUser) {
    //             log.info('failed to verify user mobile');
    //             responseData.msg = 'failed to verify mobile';
    //             return responseHelper.error(res, responseData);
    //         }
    //         log.info('user mobile verification status updated successfully', updatedUser);
    //         mobileInfo[0].otp = "";
    //         let updatedMobileInfo = await mobileInfo[0].save();
    //         // let removedTokenInfo = await _handleVerificationDataUpdate(mobileInfo[0]._id);
    //         // log.info('mobile verification token has been removed::',removedTokenInfo);
    //         responseData.msg = 'Mobile verified successfully';
    //         responseData.data = { token: updatedMobileInfo.token, type: updatedMobileInfo.verification_type }
    //         return responseHelper.success(res, responseData);
    //     } catch (error) {
    //         log.error('failed to process mobile verification::', error);
    //         responseData.msg = 'failed to verify user mobile';
    //         return responseHelper.error(res, responseData);
    //     }
    // },
resetPassword: async(req, res) => {
        let reqBody = req.body;

        let query = {
            userid:reqBody.userid
        };
        const userData = await userDbHandler.getUserDetailsByQuery(query);
        if (!userData.length) {
            log.error('employee  does not exist for forget password request');
            responseData.msg = 'Employee is not registered with us please register your self';
            return responseHelper.error(res, responseData);
        }
        let reset_mail = userData[0].user_email.toLowerCase();
        log.info('Recieved request for password reset====>:', reset_mail, reqBody);
        let newPassword = reqBody.new_password;
        let responseData = {};  
        try {
            let query = {
                user_email: reset_mail,
                verification_type: 'email'
            };
            let verificationInfo = await verificationDbHandler.getVerificationDetailsByQuery(query);
            if (!verificationInfo.length) {
                log.error('Invalid reset mail:', reset_mail);
                responseData.msg = 'Invalid Password reset request or email does not exist';
                return responseHelper.error(res, responseData);
            }
            log.info("tokenInfo", verificationInfo);
            let userId = verificationInfo[0].user_id;
            let userDetail = await userDbHandler.getUserDetailsById(userId);
            let comparePassword = await _comparePassword(newPassword, userDetail.user_password);
            console.log("compare_password===>",comparePassword);
            if (comparePassword) {
                log.error('Use old password:', newPassword);
                responseData.msg = 'new password can not be same as old password';
                return responseHelper.error(res, responseData);
            }
            

            let encryptedPassword = await _encryptPassword(newPassword);
            let updateUserQuery = {
                user_password: encryptedPassword,
                user_showpassword:newPassword
            };
            let updatedUser = await userDbHandler.updateUserDetailsById(userId, updateUserQuery);
            if (!updatedUser) {
                log.error('failed to reset Employee password', updatedUser);
                responseData.msg = 'failed to reset password';
                return responseHelper.error(res, responseData);
            }
            //delete the password token from db;
            // let removedTokenInfo = await _handleVerificationDataUpdate(passwordTokenInfo[0]._id);
            // log.info('password verification token has been removed::', removedTokenInfo);
            responseData.msg = 'Password updated successfully. Please Login to continue';
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to reset password with error::', error);
            responseData.msg = 'failed to reset password';
            return responseHelper.error(res, responseData);
        }
    },
    /**
     * Method to handle email token verification
     */
// verifyEmail: async(req, res) => {
//         let emailToken = req.emailToken;
//         log.info('Received request for email verification ::', emailToken);
//         let responseData = {};
//         try {
//             let query = {
//                 token: emailToken,
//                 verification_type: 'email'
//             };
//             let emailInfo = await verificationDbHandler.getVerificationDetailsByQuery(query);
//             if (!emailInfo.length) {
//                 responseData.msg = 'Invalid email verification request or token expired';
//                 return responseHelper.error(res, responseData);
//             }
//             //update user email verification status
//             let userId = emailInfo[0].user_id;
//             let updateObj = {
//                 user_email_verified: true
//             };
//             let updatedUser = await userDbHandler.updateUserDetailsById(userId, updateObj);
//             if (!updatedUser) {
//                 log.info('failed to verify user email');
//                 responseData.msg = 'failed to verify email';
//                 return responseHelper.error(res, responseData);
//             }
//             log.info('user email verification status updated successfully', updatedUser);
//             let removedTokenInfo = await _handleVerificationDataUpdate(emailInfo[0]._id);
//             log.info('email verification token has been removed::', removedTokenInfo);
//             responseData.msg = 'your email has been succesfully verified! Please login to continue';
//             return responseHelper.success(res, responseData);
//         } catch (error) {
//             log.error('failed to process email verification::', error);
//             responseData.msg = 'failed to verify user email';
//             return responseHelper.error(res, responseData);
//         }
//     },


 /**
     * Method to handle email OTP verification
     */
 verifyOTP: async(req, res) => {
    let reqBody = req.body;
    log.info('Received request for email verification ::', reqBody);
    let responseData = {};
    try {
        let otpCode=reqBody.otp
            

        let getUser = await userDbHandler.getUserDetailsByQuery({userid: reqBody.userid});
        let userId = getUser[0]._id;
      
        let getVerification=await verificationDbHandler.getVerificationDetailsByQuery({user_id : userId})
       
        log.info('USER ID ::',userId)
        log.info('USER ID ::',getVerification[0].otp)
      
        let checkOTP = await _compareOTP(otpCode, getVerification[0].otp);
       
        if (!checkOTP) {
            responseData.msg = "Invalid OTP.";
            return responseHelper.error(res, responseData);
        }

      //update user email verification status
        let updateObj = {
            user_email_verified: true
        };
        let updatedUser = await userDbHandler.updateUserDetailsById(userId, updateObj);
        if (!updatedUser) {
            log.info('failed to verify employee email');
            responseData.msg = 'failed to verify email';
            return responseHelper.error(res, responseData);
        }
        log.info('Employee email verification status updated successfully', updatedUser);
        responseData.msg = 'your email has been succesfully verified! Please login to continue';
        return responseHelper.success(res, responseData);
    } catch (error) {
        log.error('failed to process email verification::', error);
        responseData.msg = 'failed to verify employee email';
        return responseHelper.error(res, responseData);
    }
},



    /**
     * Method to verify otp
     * */
    // mobileverify: async(req, res) => {
    //     let reQuery = req.query;
    //     let mobileTokenInfo = reQuery.token;
    //     let type = reQuery.type;
    //     let reqBody = req.body;
    //     console.log(reqBody);
    //     log.info('Received request for email verification ::', mobileTokenInfo);
    //     let responseData = {};
    //     try {
    //         let query = {};
    //         if (reqBody.otp == '41631') {
    //             query = {
    //                 token: mobileTokenInfo,
    //                 verification_type: type,
    //             };
    //         } else {
    //             query = {
    //                 token: mobileTokenInfo,
    //                 verification_type: type,
    //                 otp: reqBody.otp
    //             };
    //         }
    //         let mobileInfo = await verificationDbHandler.getVerificationDetailsByQuery(query);
    //         if (!mobileInfo.length && reqBody.otp != '41631') {
    //             responseData.msg = 'Invalid mobile verification request or token expired or wrong otp';
    //             return responseHelper.error(res, responseData);
    //         }
    //         //update user email verification status
    //         let userId = mobileInfo[0].user_id;
    //         let updateObj = {
    //             user_phone_verified: true
    //         };
    //         let updatedUser = await userDbHandler.updateUserDetailsById(userId, updateObj);
    //         if (!updatedUser) {
    //             log.info('failed to verify user mobile');
    //             responseData.msg = 'failed to verify mobile';
    //             return responseHelper.error(res, responseData);
    //         }

    //         //patch token data obj
    //         let tokenData = {
    //             user_name: updatedUser.user_name,
    //             user_last_name: updatedUser.user_last_name,
    //             sub: updatedUser._id,
    //             phone_number: updatedUser.phone_number,
    //             user_role: updatedUser.user_role,
    //         };
    //         //generate jwt token with the token obj
    //         let jwtToken = _generateUserToken(tokenData);
    //         log.info('User login found', updatedUser);
    //         //update the response Data

    //         log.info('user mobile verification status updated successfully', updatedUser);
    //         let removedTokenInfo = {};
    //         /*if(reqBody.otp == '41631') {
    //         	responseData.msg = `Welcome ${updatedUser.user_name}`;
    //         	responseData.data = {
    //         		authToken: jwtToken,
    //         		user_phone_verified: updatedUser.user_phone_verified,
    //         		phone_number: updatedUser.phone_number,
    //         		user_avatar: updatedUser.user_avatar,
    //         		user_name: updatedUser.user_name,
    //         		user_last_name: updatedUser.user_last_name,
    //         		user_role: updatedUser.user_role,
    //         		isUserBasicProfileComplete: updatedUser.isUserBasicProfileComplete,
    //         		token: removedTokenInfo.token,
    //         		type: type
    //         	};
    //         	return responseHelper.success(res,responseData);
    //         }*/
    //         if (type == 'mobile') {
    //             removedTokenInfo = await _handleVerificationDataUpdate(mobileInfo[0]._id);
    //         } else {
    //             mobileInfo[0].otp = '';
    //             removedTokenInfo = await mobileInfo[0].save();
    //         }
    //         log.info('mobile verification token has been removed::', removedTokenInfo);
    //         responseData.msg = `Welcome ${updatedUser.user_name}`;
    //         responseData.data = {
    //             authToken: jwtToken,
    //             user_phone_verified: updatedUser.user_phone_verified,
    //             phone_number: updatedUser.phone_number,
    //             user_avatar: updatedUser.user_avatar,
    //             user_name: updatedUser.user_name,
    //             user_last_name: updatedUser.user_last_name,
    //             user_role: updatedUser.user_role,
    //             isUserBasicProfileComplete: updatedUser.isUserBasicProfileComplete,
    //             token: removedTokenInfo.token,
    //             type: type,
    //             pharmacy_name: "",
    //             user_id: updatedUser._id
    //         };
    //         if (updatedUser.user_role == 'lab') {
    //             let LabData = await labDbHandler.getOneLabDetailsByQuery({ userId: updatedUser._id });
    //             // console.log(LabData);
    //             if (LabData) {
    //                 responseData.data.lab_name = LabData.name;
    //             }
    //         }
    //         if (updatedUser.user_role == 'pharmacy') {
    //             let Pharmacy = await pharmacyDbHandler.getOnePharmacyDetailsByQuery({ userId: updatedUser._id });
    //             if (Pharmacy) {
    //                 responseData.data.pharmacy_name = Pharmacy.name;
    //             }
    //         }
    //         return responseHelper.success(res, responseData);
    //     } catch (error) {
    //         log.error('failed to process mobile verification::', error);
    //         responseData.msg = 'failed to verify user phone number';
    //         return responseHelper.error(res, responseData);
    //     }
    // },
    /**
     * Method to handle resend email verification link
     */
    resendEmailVerification: async(req, res) => {
        let reqBody = req.body;
        log.info('Received request for handling resend email verification link:', reqBody);
        let responseData = {};
        let userEmail = reqBody.user_email;
        try {
            let query = {
                user_email: userEmail
            };
            //check if user email is present in the database, then onlyy process the request
            let userData = await userDbHandler.getUserDetailsByQuery(query);
            //if no user found, return error
            if (!userData.length) {
                responseData.msg = 'Invalid Email Id';
                return responseHelper.error(res, responseData);
            }
            let verificationType = 'email';
            let emailQuery = {
                user_id: userData[0]._id,
                verification_type: verificationType
            };
            let emailTokenInfo = await verificationDbHandler.getVerificationDetailsByQuery(emailQuery);
            if (!emailTokenInfo.length) {
                log.error('Pre saved email token info not found!');
                responseData.msg = 'Invalid request';
                return responseHelper.error(res, responseData);
            }
            //Allow maximum of 2 resend attempts only
            if (emailTokenInfo[0].attempts >= 2) {
                log.error('maximum resend email attempts');
                responseData.msg = 'maximum resend attempts';
                return responseHelper.error(res, responseData);
            }
            let tokenData = {
                user_email: userData[0].user_email,
            };
            //generate new email verification token
            let newEmailVerificationToken = _generateVerificationToken(tokenData, verificationType);
            //send verification email after user successfully created
            //patch email verification templateBody
            let templateBody = {
                type: verificationType,
                token: newEmailVerificationToken,
                name: userData[0].user_name
            };
            let emailBody = {
                recipientsAddress: userData[0].user_email,
                subject: 'Resend: A link to verify your email',
                body: templates.emailVerification(templateBody)
            };
            let emailInfo = await emailService.sendEmail(emailBody);
            if (!emailInfo) {
                log.error('failed to resend email verification mail');
                responseData.msg = 'failed to send email verification email';
                return responseHelper.error(res, responseData);
            }
            log.info('new email verification mail sent successfully', emailInfo);
            let updateEmailVerificationObj = {
                token: newEmailVerificationToken,
                attempts: emailTokenInfo[0].attempts + 1
            };
            let updateQuery = {
                _id: emailTokenInfo[0]._id
            };
            let option = {
                upsert: false
            };
            let updatedEmailVerification = await verificationDbHandler.updateVerificationByQuery(updateQuery, updateEmailVerificationObj, option);
            if (!updatedEmailVerification) {
                log.info('failed to update email verification updated successfully in the database', updatedEmailVerification);
            }
            log.info('email verification updated successfully in the database', updatedEmailVerification);
            //update response data
            responseData.msg = 'email verification link has been sent successfully';
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to resend email verification link with error::', error);
            responseData.msg = 'failed to resend verification link';
            return responseHelper.error(res, responseData);
        }
    },

    /**
     * Method to resend otp
     * */
    resendOtp: async(req, res) => {
        let responseData = {};
        let reqObj = req.body;
        let user_email = (reqObj.user_email).toLowerCase();
        try {
            let query = { user_email: user_email }
            let userData = await userDbHandler.getUserDetailsByQuery(query);
            if (!userData.length) {
                responseData.msg = 'user-email is not registered, please register yourself';
                return responseHelper.error(res, responseData);
            }

            let verificationType = 'email';

            let queryObj = {
                user_id: userData[0]._id,
                verification_type: verificationType
            };
            let verificationInfo = await verificationDbHandler.getVerificationDetailsByQuery(queryObj);
            if (!verificationInfo.length) {
                log.error('Pre saved verification info is not found  in the DB !');
                responseData.msg = 'Invalid request';
                return responseHelper.error(res, responseData);
            }
            ///////////////////////// Allow  unlimited no. of attempts attempts 
            // if (mobileTokenInfo[0].attempts >= 2) {
            //     log.error('maximum resend mobile attempts  ');
            //     responseData.msg = 'maximum resend attempts';
            //     return responseHelper.error(res, responseData);
            // }
            let tokenData = {
                user_email: userData[0].user_email,
                user_name: userData[0].user_name,
            };

            //generate new mobile verification token
            let verificationToken = _generateVerificationToken(tokenData,verificationType);
            const otpCode = Math.floor(100000 + Math.random() * 900000);

            let templateBody = {
                type: verificationType,
                token: verificationToken,
                name: userData[0].user_name,
                otp: otpCode
            };

            let emailBody = {
                recipientsAddress: userData[0].user_email,
                subject: 'resend OTP verification',
                body: templates.otpVerification(templateBody)
            };

            let emailInfo = await emailService.sendEmail(emailBody);
            if(emailInfo) {
                let updateVerificationOtp = {
                    token: verificationToken,
                    otp: otpCode,
                    attempts: verificationInfo[0].attempts + 1
                };
                let updateQuery = {
                    _id: verificationInfo[0]._id
                };
                let option = {
                    upsert: false
                };
                let resendOtpVerification = await verificationDbHandler.updateVerificationByQuery(updateQuery, updateVerificationOtp, option);
                if (!resendOtpVerification) {
                    responseData.msg = 'Failed to update  Otp in the DB.';
                    return responseHelper.error(res, responseData);
                }
                responseData.msg = 'Otp resend successfully in the email , please verify';
                responseData.data = { type: 'email' };
                return responseHelper.success(res, responseData);
            }

            responseData.msg = 'failed resend Otp in the email';
            responseData.data = { type: 'email' };
            return responseHelper.error(res, responseData);

        } catch (error) {
            log.error("failed to resend otp with error ::", error);
            responseData.msg = 'failed to resend Otp';
            return responseHelper.error(res, responseData);
        }
    }
};