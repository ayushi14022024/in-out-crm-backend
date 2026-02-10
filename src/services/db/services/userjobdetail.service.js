'use strict';
const UserJobDetailModel = require('../models/userjobdetail');
let instance;
/*********************************************
 * METHODS FOR HANDLING UserJobDetail MODEL QUERIES
 *********************************************/
class UserJobDetail {
	constructor() {
		//if UserJobDetail instance already exists then return
		if(instance) {
			return instance;
		}
		this.instance = this;
		this._UserJobDetailController = UserJobDetailModel;
	}
	createUserJobDetail(UserJobDetailObj) {
		let model = new this._UserJobDetailController(UserJobDetailObj);
		return model.save(UserJobDetailObj);
	}
	getUserJobDetailDetailsByQuery(query,projection = {}){
		return this._UserJobDetailController.find(query, projection).populate("job_id").populate("user_id").populate("service_id").populate("job_id.services.service_id");
	} 
	
	getUserJobDetailDetailsById(UserJobDetailId, projection) {
		if (projection) {
			return this._UserJobDetailController.findOne({ _id: UserJobDetailId }, projection).populate("job_id").populate("user_id").populate("service_id");
		}
		return this._UserJobDetailController.findOne({ _id: UserJobDetailId }).populate("job_id").populate("user_id").populate("service_id");
	}
	updateUserJobDetailDetailsById(UserJobDetailId, updatedObj) {
		return this._UserJobDetailController.findByIdAndUpdate(UserJobDetailId, { $set : updatedObj });
	}
	updateUserJobDetailByQuery(query, updatedObj, option) {
		return this._UserJobDetailController.updateMany(query, { $set: updatedObj }, option);
	}
	deleteUserJobDetailById(UserJobDetailId) {
		return this._UserJobDetailController.findByIdAndRemove(UserJobDetailId);
	}
}
module.exports = new UserJobDetail();
