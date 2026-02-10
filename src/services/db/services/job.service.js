'use strict';
const jobModel = require('../models/job');
let instance;
/*********************************************
 * METHODS FOR HANDLING job MODEL QUERIES
 *********************************************/
class job {
	constructor() {
		//if job instance already exists then return
		if(instance) {
			return instance;
		}
		this.instance = this;
		this._jobController = jobModel;
	}
	createjob(jobObj) {
		let model = new this._jobController(jobObj);
		return model.save(jobObj);
	}
	getjobDetailsByQuery(query,projection = {}){
		return this._jobController.find(query, projection).sort({ 'order' : 'asc'});
	} 
	getUserMyAlljobDetailsByQuery(query,projection = {}){
		return this._jobController.find(query, projection).populate("services.service_id");
	} 
	getjobDetailsById(jobId, projection) {
		if (projection) {
			return this._jobController.findOne({ _id: jobId }, projection).populate("services.service_id");
		}
		return this._jobController.findOne({ _id: jobId }).populate("services.service_id");
	}
	getjobDetailsByIdWithoutPop(jobId, projection) {
		if (projection) {
			return this._jobController.findOne({ _id: jobId }, projection);
		}
		return this._jobController.findOne({ _id: jobId });
	}
	updatejobDetailsById(jobId, updatedObj) {
		return this._jobController.findByIdAndUpdate(jobId, { $set : updatedObj });
	}
	updatejobByQuery(query, updatedObj, option) {
		return this._jobController.updateMany(query, { $set: updatedObj }, option);
	}
	deletejobById(jobId) {
		return this._jobController.findByIdAndRemove(jobId);
	}

	OrderUpdatejobById(item) {
        return this._jobController.updateOne({ _id: item._id }, { $set: { order: item.order } });
	}
}
module.exports = new job();
