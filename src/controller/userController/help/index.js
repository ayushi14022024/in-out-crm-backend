
'use strict';
const logger = require('../../../services/logger');
const log = new logger('helpInfoController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const jwtService = require('../../../services/jwt');
const responseHelper = require('../../../services/customResponse');
const adminDbHandler = dbService.Admin;
const config = require('../../../config/environments');
const { query } = require('express');
const HelpDbHandler = dbService.help;
const HelpDbHandlerHelpInfo = dbService.helpinfo;
const contactDBHandler = dbService.Contact;

module.exports = {
   
    Help: async (req, res) => {
        try {
            console.log(req.user);
            let responseData = {};
            let user = req.user;
           let email= user.user_email
         const newImage = {
                query: req.body.query,
                email: email,
                name:user.user_name
            }

            const querydata = {
                email
            }
            const getdata = await HelpDbHandler.gethelpDetailsByQuery(querydata);
            if (getdata.length===0) {
                const data = await HelpDbHandler.createhelp(newImage)
                
                if (!data) {
                    responseData.msg = "Some error"
                    return responseHelper.error(res, responseData);
                    
                }
            log.info('Help created in the database collection', data);
            responseData.msg = "Query Submitted Successfully.";
            return responseHelper.success(res, responseData);
            }
           

            const data = await HelpDbHandler.updatehelpDetailsById(getdata[0]._id, newImage);
            if (!data) {
                responseData.msg = "Help not Exist"
                return responseHelper.error(res, responseData);
            }
            log.info('Help updated in the database collection', data);
            responseData.msg =  "Thankyou..Query Submitted Successfully.";
            return responseHelper.success(res, responseData);
          

        } catch (error) {
            log.error('failed to create Help with error::', error);
            responseData.msg = 'failed to create Help';
            return responseHelper.error(res, responseData);
        }
    },
   
    helpInfo: async (req, res) => {
        let responseData = {};
        try {
            
          
            //const getdata = await HelpDbHandlerHelpInfo.gethelpDetailsByQuery();
            const getdata = await contactDBHandler.getcontactDetailsByQuery();
            
            responseData.data =  getdata;
            return responseHelper.success(res, responseData);
          

        } catch (error) {
            log.error('failed to create Help with error::', error);
            responseData.msg = 'failed to create Help';
            return responseHelper.error(res, responseData);
        }
    },
};