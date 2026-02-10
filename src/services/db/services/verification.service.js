'use strict';
const verificationModel = require('../models/verification');
let instance;
/******************************************************
 * METHODS FOR HANDLING EMAIL VERIFICATION MODEL QUERIES
 *******************************************************/
class Verification {
	constructor() {
		//if email instance already exists then return
		if(instance) {
			return instance;
		}
		this.instance = this;
		this._verificationController = verificationModel;
	}
	createVerification(verificationObj) {
		let model = new this._verificationController(verificationObj);
		return model.save(verificationObj);
	}
	async getVerificationDetailsByQuery(query) {
		try {
		  return await this._verificationController.find(query, {});;
		} catch (error) {
		  console.error('Error in getVerificationDetailsByQuery:', error);
		  throw error;  
		}
	  }
	  
	  async updateVerificationByQuery(query, updatedObj, option) {
		try {
		  return await this._verificationController.updateMany(query, { $set: updatedObj }, option);;
		} catch (error) {
		  console.error('Error in updateVerificationByQuery:', error);
		  throw error;  
		}
	  }
	  
	deleteVerificationById(id) {
		return this._verificationController.findByIdAndRemove(id);
	}
}
module.exports = new Verification();
