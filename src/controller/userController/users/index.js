'use strict';
const logger = require('../../../services/logger');
const log = new logger('userInfoController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const config = require('../../../config/environments');
const jwtService = require('../../../services/jwt');
const responseHelper = require('../../../services/customResponse');
const userDbHandler = dbService.User;
const jobDbHandler = dbService.Job;
const userjobDBHandler=dbService.userjobdetail;
const verificationDbHandler = dbService.Verification;
const contactDBHandler = dbService.Contact;
const serviceDBHandler = dbService.AdminServicedatadetail;
const BannerDbHandler = dbService.Banner;
const multerService = require('../../../services/multer')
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
     * Method to get User Profilr
     */
    getProfile: async(req, res) => {
        let user = req.user;
        let id = user.sub;
        log.info('Recieved request for User Profile for User:', user);
        let responseData = {};
        try {
            // let userData = await userDbHandler.getUserDetailsById(id, {user_password: 0});
            let userData = await userDbHandler.getUserDetailsById(id);
            if(!userData){
                responseData.msg = `user profile does not exist .`;
                return responseHelper.success(res, responseData);
            } else {
                var uData = {...userData._doc};
                var tempAdd = uData.address;
                uData.fullAddress = "";
                for(let addKey in tempAdd){
                    uData.fullAddress = uData.fullAddress+tempAdd[addKey]+" ";
                }
                
            }
            responseData.msg = `Data Fetched Successfully .`;

            responseData.data = uData;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to get user signup with error::', error);
            responseData.msg = 'failed to get user login';
            return responseHelper.error(res, responseData);
        }
    },

    /**
     *  Method to update Profile
     */
     updateProfile: async(req, res) => {
        let reqObj = req.body; 
        let user = req.user;
        let id = user.sub;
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
            if (checkPhoneNumber.length && checkPhoneNumber[0]._id != id) {
                responseData.msg = 'Phone Number Already Exist .';
                return responseHelper.error(res, responseData);
            }
            if (checkUsername.length && checkUsername[0]._id != id) {
                responseData.msg = 'Employee Name Already Exist .';
                return responseHelper.error(res, responseData);
            }

            let user_avatar = userData.user_avatar;
            if (req.file) {
                user_avatar  = req.file.location;
            }
            let updatedObj = {
                user_name: reqObj.user_name,
                phone_number: reqObj.phone_number,
                user_avatar: user_avatar,
                user_bio: reqObj.user_bio,
            }
            let updateProfile = await userDbHandler.updateUserDetailsById(id, updatedObj);
            responseData.msg = `Data updated sucessfully.`;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to get employee signup with error::', error);
            responseData.msg = 'failed to get employee login';
            return responseHelper.error(res, responseData);
        }
    },

    /**
     * Method to handle change password
     */
    changePassword: async(req, res) => {
        let reqObj = req.body; 
        let user = req.user;
        let id = user.sub;
        log.info('Recieved request for Employee Profile update:', reqObj);
        let responseData = {};
        try {
            let userData = await userDbHandler.getUserDetailsById(id);
            let comparePassword = await _comparePassword(reqObj.old_password, userData.user_password);
            if (!comparePassword) {
                responseData.msg = `Invalid old password.`;
                return responseHelper.error(res, responseData);
            }
            let compareNewAndOld = await _comparePassword(reqObj.new_password, userData.user_password);
            if (compareNewAndOld) {
                responseData.msg = `New password must be different from old password.`;
                return responseHelper.error(res, responseData);
            }
            let updatedObj = {
                user_password: await _encryptPassword(reqObj.new_password),
                user_showpassword:reqObj.new_password
            }
            let updateProfile = await userDbHandler.updateUserDetailsById(id, updatedObj);
            responseData.msg = `Data updated sucessfully.`;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to update with error::', error);
            responseData.msg = 'failed to update data';
            return responseHelper.error(res, responseData);
        }
    },


    // deleteAccount : async (req,res) =>{
    //     let user = req.user;
    //     let id = user.sub;
    //     log.info('Recieved request for Delete Account:', req.user);
    //     let responseData = {};
    //     try {
    //         let userData = await userDbHandler.getUserDetailsById(id);
    //         if(!userData) {
    //             responseData.msg = `account does not exist.`;
    //             return responseHelper.error(res, responseData);
    //         }

    //         let accountDeleted = await userDbHandler.deleteUserById(id)
    //         if(!accountDeleted) {
    //             responseData.msg = `error while deleting the account .`;
    //             return responseHelper.error(res, responseData);
    //         }
    
    //         responseData.msg = `Account deleted sucessfully .`;
    //         return responseHelper.success(res, responseData);

    //     } catch (error) {
    //         log.error('failed to update with error::', error);
    //         responseData.msg = 'failed to update data';
    //         return responseHelper.error(res, responseData);
    //     }
    // },


    deleteAccount: async (req, res) => {
        try {
            let responseData = {};
            let user = req.user;
            const _id = user.sub;
            let updatedData = {
                active: req.body.active
            }
            let updateUser = await userDbHandler.updateUserDetailsById(_id, updatedData);
            if (!updateUser) {
                responseData.msg = "error while deleting the account."
                return responseHelper.error(res, responseData);
            }
            log.info('Employee updated in the database collection', updateUser);
            responseData.msg = "Account deleted sucessfully.";
            return responseHelper.success(res, responseData);

        } catch (err) {
            log.error('failed to fetch data with error::', err);
            responseData.msg = 'failed to fetch data';
            return responseHelper.error(res, responseData);
        }

    },


    uploadProfilelogo : async(req,res) => {
        let id = req.user.sub;
        let responseData = {}
        try {
        const files = req.files;
	    const imageUrls = await Promise.all(files.map(file => multerService.generateImageUrl(file)));
    
        if(typeof(imageUrls) === "string") return res.status(400).json({error:"Error in Uploading Images"})
        if(typeof(imageUrls) === "string") return response.error({msg: "Error in Uploading Images"})

        let uploadedObj = {
            profile_pic : imageUrls
        }

        let updateProfile = await userDbHandler.updateUserDetailsById(id, uploadedObj);
        if(!updateProfile) {
            responseData.msg = `error while uploading the image .`;
            return responseHelper.error(res, responseData);
        }

        updateProfile = await userDbHandler.getUserDetailsById(id);
        responseData.msg = `image uploaded suceesfully.`;
        responseData.result = updateProfile
            return responseHelper.success(res, responseData);
            
        } catch (error) {
            log.error('failed to upload profile_pic with error::', error);
            responseData.msg = 'failed to update data';
            return responseHelper.error(res, responseData);
        }
    },

    // my_all_jobs: async (req, res) => {
    //     let user = req.user;
    //     const id = req.params._id;
    //     log.info('Received request for Employee Profile for Employee:', user);
    //     let responseData = {};
    
    //     try {
      
    //         //let jobData = await jobDbHandler.getjobDetailsByQuery({Employee_assigned:id});
    //         let jobData = await jobDbHandler.getjobDetailsByQuery({});

    //         if (!jobData || jobData.length === 0) {
    //             responseData.msg = 'No jobs found for the employee.';
    //             return responseHelper.success(res, responseData);
    //         }
   
    //         responseData.msg = 'Data Fetched Successfully.';
    //         responseData.data = jobData;
    //         return responseHelper.success(res, responseData);
    //     } catch (error) {
    //         log.error('Failed to get employee signup with error:', error);
    //         responseData.msg = 'Failed to get employee login';
    //         return responseHelper.error(res, responseData);
    //     }
    // },
     


    my_all_jobs: async (req, res) => {
        try {
    
            const email = req.params._id;
            let responseData = {};
            const query = {}
            const job = await jobDbHandler.getjobDetailsByQuery(query)
            if (!job) {
                responseData.msg = "No Such job exists"
                return responseHelper.error(res, responseData);
            }
            const banner = await BannerDbHandler.getbannerDetailsByQuery(query);
            const logo = await BannerDbHandler.getbannerDetailsById(banner[0]._id);
           const data={
            job,
            logo
            }
            responseData.msg = "Data Fetched Successfully.";
            responseData.data = data;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch  job data with error::', error);
            responseData.msg = 'failed to fetch job data'
            return responseHelper.error(res, responseData);
        }
    },
    In_punch_detail: async (req, res) => {
        try {
            const user = req.user;
            const jobId = req.params._id;
            log.info('Received request for Employee Profile for Employee:', user);
            const responseData = {};
    
            // Retrieve job details by ID
            const jobData = await jobDbHandler.getjobDetailsByIdWithoutPop(jobId);
    
            // Check if jobData is empty
            if (!jobData || jobData.length === 0) {
                responseData.msg = 'No jobs found for the employee.';
                return responseHelper.error(res, responseData);
            }

            var start = new Date();
            start.setHours(0,0,0,0);

            var end = new Date();
            end.setHours(23,59,59,999);

            let queryObj = {
                'user_id' : user.sub,
                'job_id' : jobId,
                'created_at' : {$gte: start, $lt: end},
            };
            // const Punch = await userjobDBHandler.getUserJobDetailDetailsByQuery(queryObj, {}).sort({created_at: -1});
            // if(Punch.length > 0){
            //     var punchRecord = Punch[0];
            //     console.log(punchRecord);
            //     if(punchRecord.user_out_time.length == 0){

            //         responseData.msg = 'Please Punch Out for'+" "+punchRecord?.service_id?.name +" "+ "service"
            //         // responseData.msg = 'Please Punch Out from previouse service'
                    
            //         return responseHelper.error(res, responseData);
            //     }
            //    // console.log(Punch[0]);
            //    // console.log(Punch[Punch.length-1]);
            // }
      
        
    
            const newUserJob = {
                user_in_time: req.body.user_in_time,
                user_out_time: req.body.user_out_time,
                user_in_date: req.body.user_in_date,
                user_out_date: req.body.user_out_date,
                in_time_job_location: req.body.in_time_job_location,
                out_time_job_location: req.body.out_time_job_location,
                job_id: jobId,
                user_id:user.sub,
                service_id:req.body.service_id,
                punch_in_key: "1"
            };
    
            // Create user job detail
            const data = await userjobDBHandler.createUserJobDetail(newUserJob);

            // Check if user job detail creation was successful
            if (!data) {
                responseData.msg = 'Some problem in employee Punch In creation.';
                return responseHelper.error(res, responseData);
            }
    
            log.info('Punch In deatail created in the database collection', data);
            responseData.msg = 'Thank you.';
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('Failed to handle Punch In request:', error);
            const responseData = {
                msg: 'Failed Punch In!'
            };
            return responseHelper.error(res, responseData);
        }
    },
    
    Out_punch_detail: async (req, res) => {
        let user = req.user;
        const id = req.params._id;
        log.info('Received request for Employee Profile for Employee:', user);
        let responseData = {};
    
        try {
            let PunchData = await userjobDBHandler.getUserJobDetailDetailsById(id);
    
            if (!PunchData || PunchData.length === 0) {
                responseData.msg = 'No Punch Details found for the employee.';
                return responseHelper.success(res, responseData);
            }
    
            let punch_in_key; // Declare punch_in_key variable
    
            if (PunchData.punch_in_key === "1") {
                punch_in_key = "2";
            } else if (PunchData.punch_in_key === "2") {
                punch_in_key = "1";
            } else {
                responseData.msg = 'Invalid punch_in_key value.';
                return responseHelper.error(res, responseData);
            }
    
            const updatePunchData = {
                punch_in_key: punch_in_key,
                user_out_time: req.body.user_out_time,
                user_out_date: req.body.user_out_date,
                out_time_job_location: req.body.out_time_job_location,
            };
    
            const data = await userjobDBHandler.updateUserJobDetailDetailsById(id, updatePunchData);
            if (!data) {
                responseData.msg = "Some Problem..";
                return responseHelper.error(res, responseData);
            }
    
            log.info('Punch updated in the database collection', data);
   
            responseData.msg = "Thank you.";
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('Failed to get employee signup with error:', error);
            responseData.msg = 'Punch out Failed!';
            return responseHelper.error(res, responseData);
        }
    },
    
    get_single_punch_detail_backup: async (req, res) => {
        try {
            let responseData = {};
            const _id = req.params._id;
            const Punch = await userjobDBHandler.getUserJobDetailDetailsById(_id);
            if (!Punch) {
                responseData.msg = "No Such Punch details exists"
                return responseHelper.error(res, responseData);
            }
            for (let j = 0; j < Punch.user_id.Employee_assigned.length; j++) {
                const element2 = Punch.Employee_assigned[j];
              
                const job = await jobDbHandler.getjobDetailsById(element2);
                element2 = job; 
            }
            responseData.msg = "Data Fetched Successfully .";
            responseData.data = Punch;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch Punch data with error::', error);
            responseData.msg = 'failed to fetch Punch data'
            return responseHelper.error(res, responseData);
        }
    }, 

    check_punch_status: async (req, res) => {
        let responseData = {};
        try {
            
            const job_id = req.params._id;
            const service_id = req.query.service_id;
            let user = req.user;
            var start = new Date();
            start.setHours(0,0,0,0);

            var end = new Date();
            end.setHours(23,59,59,999);


            let queryObj = {
                'user_id' : user.sub,
                'job_id' : job_id,
                'service_id' : service_id,
                "deletepunch_status":false,
                'created_at': {
                    $gte: start, 
                    $lt: end
                }
            };
            const Punch = await userjobDBHandler.getUserJobDetailDetailsByQuery(queryObj, {});
         
       
        //  if(Punch[Punch.length-1].punch_in_key==1){
           
        //     for (let i = 0; i < Punch[Punch.length-1].job_id.services.length; i++) {
        //         const element = Punch[Punch.length-1].job_id.services[i];
        //         console.log(element.service_id,"service.........");
        //         if(element.service_id==req.body.service_id){
        //             console.log(element._id);
        //             const service = await serviceDBHandler.getservicedataDetailsById(req.body.service_id);
        //             console.log(service.name);
        //             console.log(service.name);
        //       responseData.msg = 'Please Punch Out'+" "+ service.name +" "+ "service"
        //       return responseHelper.error(res, responseData);
        //                 }
        //     }
          
          
        //  }
            let newObj = {
                "key":Punch[Punch.length-1].punch_in_key,
                "data": Punch.map(item => ({
                  "user_in_time": item.user_in_time,
                  "user_out_time": item.user_out_time,
                  "user_in_date": item.user_in_date,
                  "user_out_date": item.user_out_date,
                  "in_time_job_location": item.in_time_job_location,
                  "out_time_job_location": item.out_time_job_location,
                  "_id": item._id
                })),
                "job_id": Punch.map(item => item.job_id),
                "user_id": Punch.map(item => item.user_id),
                "service_id": Punch.map(item => item.service_id)
              };
              
            
            responseData.msg = "Data Fetched Successfully .";
            responseData.data = newObj;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch Punch data with error::', error);
            responseData.msg = 'failed to fetch Punch data'
            return responseHelper.error(res, responseData);
        }
    }, 

    // get_service_category: async (req, res) => {
    //     let responseData = {};
    //     try {
            
    //         const job_id = req.params._id;
    //         let user = req.user;
         
    //         const Punch = await serviceDBHandler.getservicedataDetailsByQuery({}, {});
                        
    //         responseData.msg = "Data Fetched Successfully .";
    //         responseData.data = Punch;
    //         return responseHelper.success(res, responseData);
    //     } catch (error) {
    //         log.error('failed to fetch Punch data with error::', error);
    //         responseData.msg = 'failed to fetch Punch data'
    //         return responseHelper.error(res, responseData);
    //     }
    // },
    get_service_category: async (req, res) => {
        try {
            let responseData = {};
        
            const _id = req.params._id;
            const job = await jobDbHandler.getjobDetailsById(_id);
            if (!job) {
                responseData.msg = "No Such Property exists"
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Fetched Successfully.";
            responseData.data = job;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch  Property data with error::', error);
            responseData.msg = 'failed to fetch Property data'
            return responseHelper.error(res, responseData);
        }
    },
};