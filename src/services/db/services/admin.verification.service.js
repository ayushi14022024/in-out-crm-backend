'use strict';
const adminverificationModel = require('../models/adminverification');
let instance;
/******************************************************
 * METHODS FOR HANDLING EMAIL VERIFICATION MODEL QUERIES
 *******************************************************/
class AdminVerification {
	constructor() {
		//if email instance already exists then return
		if(instance) {
			return instance;
		}
		this.instance = this;
		this._adminverificationController = adminverificationModel;
	}
	admincreateVerification(verificationObj) {
		let model = new this._adminverificationController(verificationObj);
		return model.save(verificationObj);
	}
	admingetVerificationDetailsByQuery(query,projection = {}){
       
		return this._adminverificationController.find(query, projection);
	}
	adminupdateVerificationByQuery(query, updatedObj, option) {
		return this._adminverificationController.updateMany(query, { $set: updatedObj }, option);
	}
	admindeleteVerificationById(id) {
		return this._adminverificationController.findByIdAndRemove(id);
	}
}
module.exports = new AdminVerification();
