
'use strict';
const logger = require('../../../services/logger');
const log = new logger('adminJobController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const jwtService = require('../../../services/jwt');
const responseHelper = require('../../../services/customResponse');
const adminDbHandler = dbService.Admin;
const config = require('../../../config/environments');
const { query } = require('express');
const jobDbHandler = dbService.Job;
const BannerDbHandler = dbService.Banner;
const jobModel = require('../../../services/db/models/job');
module.exports = {

    add_admin_job: async (req, res) => {
        try {
            let responseData = {};
            const reqObj = req.body;  // Corrected typo in req.boby to req.body
      
            const email = req.body.client_email;
            const query = {
                email
            }
            const existingJobs = await jobDbHandler.getjobDetailsByQuery({});

    // Determine the next order value
    const nextOrder = existingJobs.reduce((maxOrder, job) => Math.max(maxOrder, job.order || 0), 0) + 1;

           const NewJob = {
                client_name: req.body.client_name,
                client_email: req.body.client_email,
                client_phone_number: req.body.client_phone_number,
                address: req.body.address,
                property_name: req.body.property_name,
                zone: req.body.zone,
                color: req.body.color,
                order:nextOrder,
                services:req.body.services
            }
          
            const getdata = await jobDbHandler.getjobDetailsByQuery(query);
            
            // const getpropertyname = await jobDbHandler.getjobDetailsByQuery({property_name:req.body.property_name});
            // if (getpropertyname.length) {
            //     return responseHelper.error(res, { msg:  'Property Name Already Exist.'  });
            // }
            

            const datanamesensitive =  await jobDbHandler.getjobDetailsByQuery({});
         
    
            // Case-sensitive comparison for service name
            const caseInsensitiveMatch = datanamesensitive.find(data => data.property_name.toLowerCase() === req.body.property_name.toLowerCase());

            if (caseInsensitiveMatch) {
                return responseHelper.error(res, { msg:  'Property Name Already Exist.'  });
            }
            if (getdata.length === 0) {
                const data = await jobDbHandler.createjob(NewJob)
    
                if (!data) {
                    responseData.msg = "Some Problem in Creation."
                    return responseHelper.error(res, responseData);
                }
                log.info('job created in the database collection', data);
                responseData.msg = "Property created Successfully.";
                return responseHelper.success(res, responseData);
            }
    
            responseData.msg = "Property already exists."  // Corrected typo in exist to exists
            return responseHelper.error(res, responseData);
    
        } catch (error) {
            log.error('failed to create job with error::', error);
            responseData.msg = 'failed to create Property';
            return responseHelper.error(res, responseData);
        }
    }
    ,

 

   
    get_admin_alljob: async (req, res) => {
        try {
            let responseData = {};
            const query = {}
            
            const job = await jobDbHandler.getjobDetailsByQuery(query)
            if (!job) {
                responseData.msg = "No Such Property exists"
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Fetched Successfully.";
            responseData.data = job;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch  job data with error::', error);
            responseData.msg = 'failed to fetch Property data'
            return responseHelper.error(res, responseData);
        }
    },
    
    get_admin_single_job: async (req, res) => {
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
    delete_admin_job: async (req, res) => {
        try {
            let responseData = {};
            const _id = req.params._id;
            const job = await jobDbHandler.deletejobById(_id);
            if (!job) {
                responseData.msg = "No Such Property exists"
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Deleted Successfully.";
            responseData.data = job;
            return responseHelper.success(res, responseData);



        } catch (error) {
            log.error('failed to Deleted  job data with error::', error);
            responseData.msg = 'failed to Delete Property data'
            return responseHelper.error(res, responseData);
        }
    },

    update_admin_job: async (req, res) => {
        try {
            log.info('Received request for update job:', req.body);
            console.log(req.body);
            let responseData = {};
            const reqObj = req.body;
            const _id = req.params._id;
            const updateJob = {
                client_name: req.body.client_name,
                // client_email: req.body.client_email,
                client_phone_number: req.body.client_phone_number,
                address: req.body.address,
                property_name: req.body.property_name,
                zone: req.body.zone,
                color: req.body.color,
                services: req.body.services
            };
    
            // const getPropertyname = await jobDbHandler.getjobDetailsByQuery({ property_name: req.body.property_name });
            // console.log(getPropertyname,"getPropertyname..............");
            
            // if (getPropertyname.length) {
            //     return responseHelper.error(res, { msg: 'Property Name Already Exists.' });
            // }
    
            const data = await jobDbHandler.updatejobDetailsById(_id, updateJob);
            if (!data) {
                responseData.msg = "Property not Exist";
                return responseHelper.error(res, responseData);
            }
    
            log.info('Property updated in the database collection', data);
            responseData.msg = "Property updated Successfully.";
            return responseHelper.success(res, responseData);
    
        } catch (error) {
            log.error('Failed to update Property with error:', error);
            responseData.msg = 'Failed to update Property';
            return responseHelper.error(res, responseData);
        }
    },
  
//     update_order_job: async (req, res) => {
//     const updatedOrder = req.body;
//     console.log(updatedOrder,"update........");
//       await jobDbHandler.updatejobByQuery(updatedOrder);

  
//     res.json({ message: 'Order updated successfully' });
//   }
update_order_job: async (req, res) => {
    try {
      const updatedOrders = req.body;
      console.log(updatedOrders, "update........");
  
      const bulkOps = updatedOrders.map((orderData) => ({
        updateOne: {
          filter: { _id: orderData._id }, // Convert _id to ObjectId
          update: { $set: { order: orderData.order } }
        }
      }));
  
      // Use bulkWrite to perform a batch update
      await jobModel.bulkWrite(bulkOps);
  
      res.json({ message: 'Order updated successfully' });
    } catch (error) {
      console.error('Error updating job details:', error);
      res.status(500).json({ message: 'Internal Server Error' });
    }
  }
  
    
};