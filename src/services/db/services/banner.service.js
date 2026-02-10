'use strict';
const bannerModel = require('../models/banner');
let instance;
/*********************************************
 * METHODS FOR HANDLING banner MODEL QUERIES
 *********************************************/
class banner {
	constructor() {
		//if banner instance already exists then return
		if(instance) {
			return instance;
		}
		this.instance = this;
		this._bannerController = bannerModel;
	}
	createbanner(bannerObj) {
		let model = new this._bannerController(bannerObj);
		return model.save(bannerObj);
	}
	getbannerDetailsByQuery(query,projection = {}){
		return this._bannerController.find(query, projection);
	} 

	getbannerDetailsById(bannerId, projection) {
		if (projection) {
			return this._bannerController.findOne({ _id: bannerId }, projection);
		}
		return this._bannerController.findOne({ _id: bannerId });
	}
	updatebannerDetailsById(bannerId, updatedObj) {
		return this._bannerController.findByIdAndUpdate(bannerId, { $set : updatedObj });
	}
	updatebannerByQuery(query, updatedObj, option) {
		return this._bannerController.updateMany(query, { $set: updatedObj }, option);
	}
	deletebannerById(bannerId) {
		return this._bannerController.findByIdAndRemove(bannerId);
	}
}
module.exports = new banner();
