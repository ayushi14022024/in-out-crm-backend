"use strict";
const userModel = require("../models/user");
let instance;
/*********************************************
 * METHODS FOR HANDLING USER MODEL QUERIES
 *********************************************/
class User {
    constructor() {
        //if user instance already exists then return
        if (instance) {
            return instance;
        }
        this.instance = this;
        this._userController = userModel;
    }
    async createUser(userObj) {
        let model = new this._userController(userObj);
        return await model.save(userObj);
    }
    async getFeaturedUsers() {
        return await this._userController.find({ featured: true }, { password: 0 });
    }
    async getUserDetailsById(userId, projection) {
        if (projection) {
            return await this._userController.findOne({ _id: userId }, projection);
        }
        return await this._userController.findOne({ _id: userId });
    }
    async getUserDetailsByQuery(query, projection = {}) {
        return await this._userController.find(query, projection);
    }

   async updateUserDetailsById(userId, updatedObj) {
        return await this._userController.findByIdAndUpdate(userId, { $set: updatedObj });
    }
    async updateUserByQuery(query, updatedObj, option) {
        return await this._userController.updateMany(query, { $set: updatedObj }, option);
    }
    async deleteUserById(userId) {
        return await this._userController.findByIdAndRemove(userId);
    }
}
module.exports = new User();