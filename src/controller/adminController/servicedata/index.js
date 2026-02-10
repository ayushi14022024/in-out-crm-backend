
'use strict';
const logger = require('../../../services/logger');
const log = new logger('adminServicedatadetailController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const jwtService = require('../../../services/jwt');
const responseHelper = require('../../../services/customResponse');
const adminDbHandler = dbService.Admin;
const config = require('../../../config/environments');
const { query } = require('express');
const ServicedataDbHandler = dbService.AdminServicedatadetail;

module.exports = {
    get_all_admin_Servicedata: async (req, res) => {
        let responseData = {};
        try {
            let getServicedataList = await ServicedataDbHandler.getservicedataDetailsByQuery({}, { admin_password: 0 });
            responseData.msg = "Data fetched successfully.";
            responseData.data = getServicedataList;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch data with error::', error);
            responseData.msg = 'failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    },
    add_admin_Servicedata: async (req, res) => {
        try {
            let responseData = {};
            let name = req.body.name;
            let service_number = req.body.service_number;
    
            const newImage = {
                name: req.body.name,
                service_number: req.body.service_number
            }
    
            const datanamesensitive = await ServicedataDbHandler.getservicedataDetailsByQuery({});
 
    
            // Case-sensitive comparison for service name
            const caseInsensitiveMatch = datanamesensitive.find(data => data.name.toLowerCase() === name.toLowerCase());

            if (caseInsensitiveMatch) {
                return responseHelper.error(res, { msg: 'Service Name Already Exist.' });
            }
            
    
            const getdatservicenumber = await ServicedataDbHandler.getservicedataDetailsByQuery({ service_number: service_number });
    
            if (getdatservicenumber.length) {
                return responseHelper.error(res, { msg: 'Service Number Already Exist.' });
            }
    
            const data = await ServicedataDbHandler.createservicedata(newImage);
    
            if (!data) {
                responseData.msg = "Some error"
                return responseHelper.error(res, responseData);
            }
    
            log.info('Servicedata created in the database collection', data);
            responseData.msg = "Service Data Created Successfully.";
            return responseHelper.success(res, responseData);
    
        } catch (error) {
            log.error('failed to create Servicedata with error::', error);
            responseData.msg = 'failed to create Servicedata';
            return responseHelper.error(res, responseData);
        }
    },
    
    get_admin_single_Servicedata: async (req, res) => {
        try {
            let responseData = {};
            const _id = req.params._id;
            const Servicedata = await ServicedataDbHandler.getservicedataDetailsById(_id);
            if (!Servicedata) {
                responseData.msg = "No Such Service Data Exists"
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Fetched Successfully.";
            responseData.data = Servicedata;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch  Servicedata data with error::', error);
            responseData.msg = 'failed to fetch Servicedata data'
            return responseHelper.error(res, responseData);
        }
    },
    update_admin_Servicedata: async (req, res) => {
        try {
            log.info('Received request for updating Servicedata:', req.body);
            let responseData = {};
            const _id = req.params._id;
            const name = req.body.name;
            const service_number = req.body.service_number;
    
            // Check if the updated service name already exists (case-insensitive)
            const existingName = await ServicedataDbHandler.getservicedataDetailsByQuery({
                name: { $regex: new RegExp("^" + name, "i") },
                _id: { $ne: _id }
            });
    
            if (existingName.length) {
                return responseHelper.error(res, { msg: 'Service Name Already Exists.' });
            }
    
            // Check if the updated service number already exists
            const existingServiceNumber = await ServicedataDbHandler.getservicedataDetailsByQuery({
                service_number: service_number,
                _id: { $ne: _id }
            });
    
            if (existingServiceNumber.length) {
                return responseHelper.error(res, { msg: 'Service Number Already Exists.' });
            }
    
            const updateServicedata = {
                name: name,
                // price: req.body.price,
                service_number: service_number
            };
    
            const data = await ServicedataDbHandler.updateservicedataDetailsById(_id, updateServicedata);
    
            if (!data) {
                responseData.msg = "Service Data not Exist";
                return responseHelper.error(res, responseData);
            }
    
            log.info('Servicedata updated in the database collection', data);
            responseData.msg = "Service Data Updated Successfully.";
            return responseHelper.success(res, responseData);
    
        } catch (error) {
            log.error('Failed to update Servicedata with error:', error);
            responseData.msg = 'Failed to update Servicedata';
            return responseHelper.error(res, responseData);
        }
    },
    
    delete_Servicedata_Account : async (req,res) =>{
        let user = req.user;
        let id = req.params._id;
        log.info('Recieved request for Delete Account:', req.user);
        let responseData = {};
        try {
            let userData = await ServicedataDbHandler.getservicedataDetailsById(id);
            if(!userData) {
                responseData.msg = `service does not exist.`;
                return responseHelper.error(res, responseData);
            }

            let accountDeleted = await ServicedataDbHandler.deleteservicedataById(id)
            if(!accountDeleted) {
                responseData.msg = `error while deleting the service.`;
                return responseHelper.error(res, responseData);
            }
    
            responseData.msg = `Service Data Deleted Sucessfully.`;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to update with error::', error);
            responseData.msg = 'failed to update data';
            return responseHelper.error(res, responseData);
        }
    }
};