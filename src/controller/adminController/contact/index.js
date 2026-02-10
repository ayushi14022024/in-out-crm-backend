
'use strict';
const logger = require('../../../services/logger');
const log = new logger('adminContactController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const jwtService = require('../../../services/jwt');
const responseHelper = require('../../../services/customResponse');
const adminDbHandler = dbService.Admin;
const config = require('../../../config/environments');
const { query } = require('express');
const ContactDbHandler = dbService.Contact;

module.exports = {
    get_all_admin_contact: async (req, res) => {
        let responseData = {};
        try {
            let getcontactList = await ContactDbHandler.getcontactDetailsByQuery({}, { admin_password: 0 });
            responseData.msg = "Data fetched successfully.";
            responseData.data = getcontactList;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch data with error::', error);
            responseData.msg = 'failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    },
    add_admin_Contact: async (req, res) => {
        try {
            let responseData = {};
            let email = req.body.email;
            let phone = req.body.phone_number;
    
            const newContact = {
                designation: req.body.designation,
                name: req.body.name,
                email: req.body.email,
                phone_number: req.body.phone_number
            };
    
            const emailQuery = { email };
            const phoneQuery = { phone_number: phone };
    
            const existingContactByEmail = await ContactDbHandler.getcontactDetailsByQuery(emailQuery);
            const existingContactByPhone = await ContactDbHandler.getcontactDetailsByQuery(phoneQuery);
    
            if (existingContactByEmail.length > 0) {
                responseData.msg = "Email already exists.";
                return responseHelper.error(res, responseData);
            }
    
            if (existingContactByPhone.length > 0) {
                responseData.msg = "Phone number already exists.";
                return responseHelper.error(res, responseData);
            }
    
            const createdContact = await ContactDbHandler.createcontact(newContact);
    
            if (!createdContact) {
                responseData.msg = "Failed to create contact.";
                return responseHelper.error(res, responseData);
            }
    
            log.info('Contact created in the database collection', createdContact);
            responseData.msg = "Contact created successfully.";
            return responseHelper.success(res, responseData);
    
        } catch (error) {
            log.error('Failed to create contact with error:', error);
            responseData.msg = 'Failed to create contact.';
            return responseHelper.error(res, responseData);
        }
    },
    
    
    
    get_admin_single_Contact: async (req, res) => {
        try {
            let responseData = {};
            const _id = req.params._id;
            const Contact = await ContactDbHandler.getcontactDetailsById(_id);
            if (!Contact) {
                responseData.msg = "No Such Contact exists"
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Fetched Successfully.";
            responseData.data = Contact;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch  Contact data with error::', error);
            responseData.msg = 'failed to fetch Contact data'
            return responseHelper.error(res, responseData);
        }
    },
    update_admin_Contact: async (req, res) => {
        try {
            log.info('Received request for update Contact:', req.body);
            let responseData = {};
            const _id = req.params._id;
    
            const updateContact = {
                designation: req.body.designation,
                name: req.body.name,
                email: req.body.email,
                phone_number: req.body.phone_number
            };
    
            // Check if the new email already exists (excluding the current contact being updated)
            const existingEmailQuery = { email: updateContact.email, _id: { $ne: _id } };
            const existingEmailContact = await ContactDbHandler.getcontactDetailsByQuery(existingEmailQuery);
            if (existingEmailContact.length > 0) {
                responseData.msg = "Email already exists.";
                return responseHelper.error(res, responseData);
            }
    
            // Check if the new phone number already exists (excluding the current contact being updated)
            const existingPhoneQuery = { phone_number: updateContact.phone_number, _id: { $ne: _id } };
            const existingPhoneContact = await ContactDbHandler.getcontactDetailsByQuery(existingPhoneQuery);
            if (existingPhoneContact.length > 0) {
                responseData.msg = "Phone number already exists.";
                return responseHelper.error(res, responseData);
            }
    
            const updatedContact = await ContactDbHandler.updatecontactDetailsById(_id, updateContact);
    
            if (!updatedContact) {
                responseData.msg = "Contact not found";
                return responseHelper.error(res, responseData);
            }
    
            log.info('Contact updated in the database collection', updatedContact);
            responseData.msg = "Contact updated successfully.";
            return responseHelper.success(res, responseData);
    
        } catch (error) {
            log.error('Failed to update contact with error:', error);
            responseData.msg = 'Failed to update contact.';
            return responseHelper.error(res, responseData);
        }
    },
    
    delete_contact_Account : async (req,res) =>{
        let user = req.user;
        let id = req.params._id;
        log.info('Recieved request for Delete Account:', req.user);
        let responseData = {};
        try {
            let userData = await ContactDbHandler.getcontactDetailsById(id);
            if(!userData) {
                responseData.msg = `account does not exist.`;
                return responseHelper.error(res, responseData);
            }

            let accountDeleted = await ContactDbHandler.deletecontactById(id)
            if(!accountDeleted) {
                responseData.msg = `error while deleting the account.`;
                return responseHelper.error(res, responseData);
            }
    
            responseData.msg = `Contact Deleted Sucessfully.`;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to update with error::', error);
            responseData.msg = 'failed to update data';
            return responseHelper.error(res, responseData);
        }
    }
};