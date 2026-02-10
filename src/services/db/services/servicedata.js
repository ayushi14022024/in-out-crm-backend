'use strict';
const servicedataModel = require('../models/servicedata');
let instance;
/*********************************************
 * METHODS FOR HANDLING servicedata MODEL QUERIES
 *********************************************/
class servicedata {
	constructor() {
		//if servicedata instance already exists then return
		if(instance) {
			return instance;
		}
		this.instance = this;
		this._servicedataController = servicedataModel;
	}
	createservicedata(servicedataObj) {
		let model = new this._servicedataController(servicedataObj);
		return model.save(servicedataObj);
	}
	getservicedataDetailsByQuery(query,projection = {}){
		return this._servicedataController.find(query, projection);
	} 

	getservicedataDetailsById(servicedataId, projection) {
		if (projection) {
			return this._servicedataController.findOne({ _id: servicedataId }, projection);
		}
		return this._servicedataController.findOne({ _id: servicedataId });
	}
	updateservicedataDetailsById(servicedataId, updatedObj) {
		return this._servicedataController.findByIdAndUpdate(servicedataId, { $set : updatedObj });
	}
	updateservicedataByQuery(query, updatedObj, option) {
		return this._servicedataController.updateMany(query, { $set: updatedObj }, option);
	}
	deleteservicedataById(servicedataId) {
		return this._servicedataController.findByIdAndRemove(servicedataId);
	}
}
module.exports = new servicedata();
