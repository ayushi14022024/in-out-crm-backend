'use strict';
const contentModel = require('../models/content');
let instance;
/*********************************************
 * METHODS FOR HANDLING Content MODEL QUERIES
 *********************************************/
class Content {
	constructor() {
		//if Content instance already exists then return
		if(instance) {
			return instance;
		}
		this.instance = this;
		this._ContentController = contentModel;
	}
	createContent(ContentObj) {
		let model = new this._ContentController(ContentObj);
		return model.save(ContentObj);
	}
	getContentDetailsByQuery(query,projection = {}){
		return this._ContentController.find(query, projection);
	} 

	getContentDetailsById(ContentId, projection) {
		if (projection) {
			return this._ContentController.findOne({ _id: ContentId }, projection);
		}
		return this._ContentController.findOne({ _id: ContentId });
	}
	updateContentDetailsById(ContentId, updatedObj) {
		return this._ContentController.findByIdAndUpdate(ContentId, { $set : updatedObj });
	}
	updateContentByQuery(query, updatedObj, option) {
		return this._ContentController.updateMany(query, { $set: updatedObj }, option);
	}
	deleteContentById(ContentId) {
		return this._ContentController.findByIdAndRemove(ContentId);
	}
}
module.exports = new Content();
