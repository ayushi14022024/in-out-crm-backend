'use strict';
const helpModel = require('../models/help');
let instance;
/*********************************************
 * METHODS FOR HANDLING help MODEL QUERIES
 *********************************************/
class help {
	constructor() {
		//if help instance already exists then return
		if(instance) {
			return instance;
		}
		this.instance = this;
		this._helpController = helpModel;
	}
	createhelp(helpObj) {
		let model = new this._helpController(helpObj);
		return model.save(helpObj);
	}
	gethelpDetailsByQuery(query,projection = {}){
		return this._helpController.find(query, projection).populate('user_email');
	} 

	gethelpDetailsById(helpId, projection) {
		if (projection) {
			return this._helpController.findOne({ _id: helpId }, projection)
		}
		return this._helpController.findOne({ _id: helpId });
	}
	updatehelpDetailsById(helpId, updatedObj) {
		return this._helpController.findByIdAndUpdate(helpId, { $set : updatedObj });
	}
	updatehelpByQuery(query, updatedObj, option) {
		return this._helpController.updateMany(query, { $set: updatedObj }, option);
	}
	deletehelpById(helpId) {
		return this._helpController.findByIdAndRemove(helpId);
	}
}
module.exports = new help();
