
'use strict';
const logger = require('../../../services/logger');
const log = new logger('adminUserjobdetailController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const jwtService = require('../../../services/jwt');
const responseHelper = require('../../../services/customResponse');
const adminDbHandler = dbService.Admin;
const config = require('../../../config/environments');
const { query } = require('express');
const userjobdetailDbHandler = dbService.userjobdetail;
const userdDbHandler = dbService.User;
const jobDbHandler = dbService.Job;
const serviceDbHandler = dbService.AdminServicedatadetail;

  
function convertToAmPmFormat(time24) {
    const [hours, minutes] = time24.split(':');
    const parsedHours = parseInt(hours, 10);
    
    const amPmTime = new Date(0, 0, 0, parsedHours, parseInt(minutes, 10), 0)
        .toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })
        .toUpperCase();  // Convert to uppercase

    return amPmTime;
};
function formatDate(inputDate) {
    const date = new Date(inputDate);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0'); // Month is zero-based
    const year = date.getFullYear().toString().slice(-2);

    return `${day}/${month}/${year}`;
}

module.exports = {

    add_admin_userjobdetail: async (req, res) => {
        try {
            console.log(req.body);
           const userId= req.body.user_id;
            const jobId = req.body.job_id;
            const serviceId = req.body.service_id;
            const responseData = {};
    
            // Retrieve job details by ID
            console.log(jobId);
            const jobData = await jobDbHandler.getjobDetailsById(jobId);
            console.log(jobData);
            // Check if jobData is empty
            if (!jobData || jobData.length === 0) {
                responseData.msg = 'No jobs found for the employee.';
                return responseHelper.error(res, responseData);
            }
            const userData = await userdDbHandler.getUserDetailsById(userId);
    
            // Check if jobData is empty
            if (!userData || userData.length === 0) {
                responseData.msg = 'Employee not found.';
                return responseHelper.error(res, responseData);
            }
            const serviceData = await serviceDbHandler.getservicedataDetailsById(serviceId);
    
            // Check if jobData is empty
            if (!serviceData || serviceData.length === 0) {
                responseData.msg = 'No services found for the employee.';
                return responseHelper.error(res, responseData);
            }
            if(!req.body.user_out_time && !req.body.user_out_date && req.body.out_time_job_location ){
                responseData.msg = 'Punch Out Time and Punch Out Date is required.';
                return responseHelper.error(res, responseData);
              }
              if(!req.body.user_out_time && req.body.user_out_date && !req.body.out_time_job_location ){
                responseData.msg = 'Punch Out Time and Punch Out Location is required.';
                return responseHelper.error(res, responseData);
              }
              if(req.body.user_out_time && !req.body.user_out_date && !req.body.out_time_job_location ){
                responseData.msg = 'Punch Out Date and Punch Out Location is required.';
                return responseHelper.error(res, responseData);
              }
          if(req.body.user_out_time && req.body.user_out_date && !req.body.out_time_job_location ){
            responseData.msg = 'Punch Out Location is required.';
            return responseHelper.error(res, responseData);
          }
          if(req.body.user_out_time && !req.body.user_out_date && req.body.out_time_job_location ){
            responseData.msg = 'Punch Out Date is required.';
            return responseHelper.error(res, responseData);
          }
          if(!req.body.user_out_time && req.body.user_out_date && req.body.out_time_job_location ){
            responseData.msg = 'Punch Out Time is required.';
            return responseHelper.error(res, responseData);
          }
          
          if(req.body.user_out_time && req.body.user_out_date && req.body.out_time_job_location ){
            const newUserPunchJob = {
                user_in_time: convertToAmPmFormat(req.body.user_in_time),
                user_out_time: convertToAmPmFormat(req.body.user_out_time),
                user_in_date: req.body.user_in_date,
                user_out_date: req.body.user_out_date,
                in_time_job_location: req.body.in_time_job_location,
                out_time_job_location: req.body.out_time_job_location,
                job_id: jobId,
                user_id:userId,
                service_id:serviceId,
                punch_in_key: "2"
            };

              // Create user job detail
              const data = await userjobdetailDbHandler.createUserJobDetail(newUserPunchJob);

              // Check if user job detail creation was successful
              if (!data) {
                  responseData.msg = 'Some problem in employee Punch In creation.';
                  return responseHelper.error(res, responseData);
              }

              log.info('Punch In deatail created in the database collection', data);
              responseData.msg = 'Thank you.';
              return responseHelper.success(res, responseData);

          }
          
            const newUserJob = {
                user_in_time: convertToAmPmFormat(req.body.user_in_time),
              
                user_in_date: req.body.user_in_date,
              
                in_time_job_location: req.body.in_time_job_location,
             
                job_id: jobId,
                user_id:userId,
                service_id:serviceId,
                punch_in_key: "1"
            };
    
            // Create user job detail
            const data = await userjobdetailDbHandler.createUserJobDetail(newUserJob);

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


    get_admin_alluserjob2monthsdetail: async (req, res) => {
        try {
            let responseData = {};
            // Calculate date 2 months ago
        const twoMonthsAgo = new Date();
        twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);

        // Query to filter job details for the last 2 months
        const query = {
            deletepunch_status: false,
            user_in_date: { $gte: twoMonthsAgo }
        };

            const job = await userjobdetailDbHandler.getUserJobDetailDetailsByQuery(query)
            if (!job) {
                responseData.msg = "No Such job exists"
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Fetched Successfully !!!";
            responseData.data = job;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch  job data with error::', error);
            responseData.msg = 'failed to fetch job data'
            return responseHelper.error(res, responseData);
        }
    },

    get_admin_alluserjobdetail: async (req, res) => {
        try {
            let responseData = {};
            // const query = {}
            const query={
                deletepunch_status:false
            }
            const job = await userjobdetailDbHandler.getUserJobDetailDetailsByQuery(query)
            if (!job) {
                responseData.msg = "No Such job exists"
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Fetched Successfully !!!";
            responseData.data = job;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch  job data with error::', error);
            responseData.msg = 'failed to fetch job data'
            return responseHelper.error(res, responseData);
        }
    },

    get_admin_single_userjobdetail: async (req, res) => {
        try {
            let responseData = {};
            const _id = req.params._id;
            const job = await userjobdetailDbHandler.getUserJobDetailDetailsById(_id);
            if (!job) {
                responseData.msg = "No Such job exists"
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Fetched Successfully !!!";
            responseData.data = job;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch  job data with error::', error);
            responseData.msg = 'failed to fetch job data'
            return responseHelper.error(res, responseData);
        }
    },

    delete_admin_userjobdetail: async (req, res) => {
        try {
            let responseData = {};
            const _id = req.params._id;
            // const job = await userjobdetailDbHandler.deleteUserJobDetailById(_id);
            let updatedObj = {
                deletepunch_status: true
            } 
            //  await userDbHandler.updateUserDetailsById(id, updatedObj);
             const job = await userjobdetailDbHandler.updateUserJobDetailDetailsById(_id,updatedObj);
            if (!job) {
                responseData.msg = "No Such job exists"
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Deleted Successfully !!!";
            responseData.data = job;
            return responseHelper.success(res, responseData);



        } catch (error) {
            log.error('failed to Deleted  job data with error::', error);
            responseData.msg = 'failed to Delete job data'
            return responseHelper.error(res, responseData);
        }
    },

    update_admin_userjobdetail: async (req, res) => {
        try {
            console.log(req.body);
            log.info('Recieved request for add job:', req.body);
            let responseData = {};
            const _id = req.params._id;
            const userId= req.body.user_id;
            const jobId = req.body.job_id;
            const serviceId = req.body.service_id;
            const updatejob = {
                   user_in_time: convertToAmPmFormat(req.body.user_in_time),
                user_out_time: convertToAmPmFormat(req.body.user_out_time),
                user_in_date: req.body.user_in_date,
                user_out_date: req.body.user_out_date,
                in_time_job_location: req.body.in_time_job_location,
                out_time_job_location: req.body.out_time_job_location,
                job_id: jobId,
                user_id:userId,
                service_id:serviceId,
                punch_in_key: "2"
            }
            const data = await userjobdetailDbHandler.updateUserJobDetailDetailsById(_id, updatejob);
            if (!data) {
                responseData.msg = "job not Exist"
                return responseHelper.error(res, responseData);
            }
            log.info('job updated in the database collection', data);
            responseData.msg = "job updated Successfully!";
            return responseHelper.success(res, responseData);


        }catch (error) {
            log.error('failed to update job with error::', error);
            responseData.msg = 'failed to update job';
            return responseHelper.error(res, responseData);
        }
    }
    ,
    get_admin_report_generate: async (req, res) => {
        try {
            console.log(req.body, "body...........");
            let responseData = {};
            const query = {
                deletepunch_status:false
            };
            const job = await userjobdetailDbHandler.getUserJobDetailDetailsByQuery(query);
    
            if (!job) {
                responseData.msg = "No such job exists";
                return responseHelper.error(res, responseData);
            }
    
            const from_date = new Date(Date.parse(req.body.from_date));
            const to_date = new Date(Date.parse(req.body.to_date));
    
            const propertyservicedata = await userjobdetailDbHandler.getUserJobDetailDetailsByQuery({
                job_id: { $in: req.body.job_id },
                service_id: { $in: req.body.service_id },
                deletepunch_status:false
            });
    
            const matchingData = propertyservicedata.filter(element => {
                const punchInDate = new Date(element.user_in_date);
                return punchInDate >= from_date && punchInDate <= to_date;
            });
            // if (!req.body.field.includes("Service Price")) {
            //     responseData.msg = "Service Price is required";
            //     return responseHelper.error(res, responseData);
            // }
       
    
            if (matchingData.length > 0) {
                // const fieldNames = req.body.field;
                const desiredSequence = [
                    "Service Name",
                    "Employee Name",
                    "Time In Date",
                    "Time In",
                    "Time In Location",
                    "Time Out Date",
                    "Time Out",
                    "Time Out Location",
                    "Service Price",
                    "Property Name",
                    "Employee Email"
                ];
    
                // Extract unique items from the field array and ensure the order specified in the desired sequence
                const fieldNames = [...new Set(desiredSequence.filter(item => req.body.field.includes(item)))];
                fieldNames.push("Service Price");
                const extractedData = matchingData.map(data => {
                    const extractedItem = {};
                    fieldNames.forEach(fieldName => {
                        switch (fieldName) {
                            case "Service Price":
                const matchingService = data.job_id.services.find(jobdata => String(data.service_id._id) === String(jobdata.service_id));
                extractedItem[fieldName] = matchingService ? matchingService.price : null;
                break;
                            case "Time In":
                                extractedItem[fieldName] = data.user_in_time;
                                break;
                            case "Time Out":
                                extractedItem[fieldName] = data.user_out_time;
                                break;
                            case "Time In Date":
                               
                                // extractedItem[fieldName] =  new Date(data.user_in_date).toISOString().split('T')[0];
                                extractedItem[fieldName] = formatDate(data.user_in_date);
                                break;
                            case "Time Out Date":
                                extractedItem[fieldName] = formatDate(data.user_out_date);
                                break;
                            case "Time In Location":
                                extractedItem[fieldName] = data.in_time_job_location;
                                break;
                            case "Time Out Location":
                                extractedItem[fieldName] = data.out_time_job_location;
                                break;
                            case "Property Name":
                                extractedItem[fieldName] = data.job_id.property_name;
                                break;
                            case "Employee Name":
                                extractedItem[fieldName] = data.user_id.user_name;
                                break;
                            case "Employee Email":
                                extractedItem[fieldName] = data.user_id.user_email;
                                break;
                            case "Service Name":
                                extractedItem[fieldName] = data.service_id.name;
                                break;
                            default:
                                extractedItem[fieldName] = data[fieldName];
                                break;
                        }
                    });
    
                    return extractedItem;
                });
    
                responseData.msg = "Data Fetched Successfully !!!";
                responseData.data = extractedData;
                return responseHelper.success(res, responseData);
            } else {
                responseData.msg = "No data found within the specified data range";
                return responseHelper.error(res, responseData);
            }
        } catch (error) {
            log.error('Failed to fetch job data with error:', error);
            responseData.msg = 'Failed to fetch job data';
            return responseHelper.error(res, responseData);
        }
    },
    
      
      
    
};