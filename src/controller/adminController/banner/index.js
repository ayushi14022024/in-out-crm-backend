'use strict';
const logger = require('../../../services/logger');
const log = new logger('adminBannerController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const jwtService = require('../../../services/jwt');
const responseHelper = require('../../../services/customResponse');
const adminDbHandler = dbService.Admin;
const config = require('../../../config/environments');
const { query } = require('express');
const BannerDbHandler = dbService.Banner;

module.exports = {

    add_admin_banner: async (req, res) => {
        try {
            let responseData = {};
            const newImage = {
                banner: req.file.location
            }


            const data = await BannerDbHandler.createbanner(newImage)

            if (!data) {
                responseData.msg = "banner already exist."
                return responseHelper.error(res, responseData);
            }
            log.info('banner created in the database collection', data);
            responseData.msg = "banner created Successfully.";
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to create banner with error::', error);
            responseData.msg = 'failed to create banner';
            return responseHelper.error(res, responseData);
        }
    },

    getBanner: async (req, res) => {
        try {
            let responseData = {};
            const _id = req.params._id;
            const banner = await BannerDbHandler.getbannerDetailsById(_id);
            if (!banner) {
                responseData.msg = "No Such banner exists"
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Fetched Successfully .";
            responseData.data = banner;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch  banner data with error::', error);
            responseData.msg = 'failed to fetch banner data'
            return responseHelper.error(res, responseData);
        }
    },
    getallbanner: async (req, res) => {
        try {
            let responseData = {};
            const query = {}
            const banner = await BannerDbHandler.getbannerDetailsByQuery(query);
            if (!banner) {
                responseData.msg = "No Such banner exists"
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Fetched Successfully .";
            responseData.data = banner;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch  banner data with error::', error);
            responseData.msg = 'failed to fetch banner data'
            return responseHelper.error(res, responseData);
        }
    },
    update_admin_banner: async (req, res) => {
        try {
            log.info('Recieved request for add banner:', req.body);
            let responseData = {};
            const _id = req.params._id
            const imageFiles = req.file;
           
            if (!imageFiles) {

                const updatebanner = {
                }
                const data = await BannerDbHandler.updatebannerDetailsById(_id, updatebanner);
                if (!data) {
                    responseData.msg = "banner not Exist"
                    return responseHelper.error(res, responseData);
                }
                log.info('banner updated in the database collection', data);
                responseData.msg = "banner updated Successfully.";
                return responseHelper.success(res, responseData);


            }else{
                const updatebanner = {
                    banner: req.file.location
                }
                const data = await BannerDbHandler.updatebannerDetailsById(_id, updatebanner);
                if (!data) {
                    responseData.msg = "banner not Exist"
                    return responseHelper.error(res, responseData);
                }
                log.info('banner updated in the database collection', data);
                responseData.msg = "banner updated Successfully.";
                return responseHelper.success(res, responseData);
            }
        }catch (error) {
            log.error('failed to update banner with error::', error);
            responseData.msg = 'failed to update banner';
            return responseHelper.error(res, responseData);
        }
    }
};