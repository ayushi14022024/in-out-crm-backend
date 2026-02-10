'use strict';
const contactModel = require('../models/contact');
let instance;
/*********************************************
 * METHODS FOR HANDLING contact MODEL QUERIES
 *********************************************/
class contact {
	constructor() {
		//if contact instance already exists then return
		if(instance) {
			return instance;
		}
		this.instance = this;
		this._contactController = contactModel;
	}
	createcontact(contactObj) {
		let model = new this._contactController(contactObj);
		return model.save(contactObj);
	}
	getcontactDetailsByQuery(query,projection = {}){
		return this._contactController.find(query, projection);
	} 

	getcontactDetailsById(contactId, projection) {
		if (projection) {
			return this._contactController.findOne({ _id: contactId }, projection);
		}
		return this._contactController.findOne({ _id: contactId });
	}
	updatecontactDetailsById(contactId, updatedObj) {
		return this._contactController.findByIdAndUpdate(contactId, { $set : updatedObj });
	}
	updatecontactByQuery(query, updatedObj, option) {
		return this._contactController.updateMany(query, { $set: updatedObj }, option);
	}
	deletecontactById(contactId) {
		return this._contactController.findByIdAndRemove(contactId);
	}
}
module.exports = new contact();
