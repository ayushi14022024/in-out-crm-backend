
'use strict';
const logger = require('../../../services/logger');
const log = new logger('adminhelpdetailController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const jwtService = require('../../../services/jwt');
const responseHelper = require('../../../services/customResponse');
const adminDbHandler = dbService.Admin;
const config = require('../../../config/environments');
const { query } = require('express');
const HelpDbHandler = dbService.help;

module.exports = {
    get_admin_all_Help_dashboard: async (req, res) => {
        try {
            console.log("aa gye..........");
            let responseData = {};
            const query = {
            }
            const Help = await HelpDbHandler.gethelpDetailsByQuery(query)
            console.log(Help);
          
            if (!Help) {
                responseData.msg = "No Such Help exists"
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Fetched Successfully.";
            responseData.data = Help;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch  Help data with error::', error);
            responseData.msg = 'failed to fetch Help data'
            return responseHelper.error(res, responseData);
        }
    },
  
    get_admin_all_Help: async (req, res) => {
        try {
            let responseData = {};
            const query = {
                read: false // Assuming you want to fetch data with read status as false initially
            };
    
            // Update read status to true for all help data
            const updateQuery = {
                read: true
            };
    
            const data = await HelpDbHandler.updatehelpByQuery(query, updateQuery);
    
            if (!data || data.length === 0) {
                responseData.msg = "No Help data found";
                return responseHelper.error(res, responseData);
            }
            const Help = await HelpDbHandler.gethelpDetailsByQuery({})
            responseData.msg = "Data Fetched Successfully.";
            responseData.data = Help;
            return responseHelper.success(res, responseData);
        } catch (error) {
            console.error('Failed to fetch Help data with error:', error);
            responseData.msg = 'Failed to fetch Help data';
            return responseHelper.error(res, responseData);
        }
    },
    

    get_admin_single_Help: async (req, res) => {
        try {
            let responseData = {};
            const _id = req.params._id;
            const Help = await HelpDbHandler.gethelpDetailsById(_id);
            if (!Help) {
                responseData.msg = "No Such Help exists"
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Fetched Successfully .";
            responseData.data = Help;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch  Help data with error::', error);
            responseData.msg = 'failed to fetch Help data'
            return responseHelper.error(res, responseData);
        }
    },

    delete_admin_Help: async (req, res) => {
        try {
            let responseData = {};
            const _id = req.params._id;
            const Help = await HelpDbHandler.deletehelpById(_id);
            if (!Help) {
                responseData.msg = "No Such Help exists"
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Deleted Successfully.";
            responseData.data = Help;
            return responseHelper.success(res, responseData);



        } catch (error) {
            log.error('failed to Deleted  Help data with error::', error);
            responseData.msg = 'failed to Delete Help data'
            return responseHelper.error(res, responseData);
        }
    },

    
};