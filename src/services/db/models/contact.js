'use strict';
const mongoose = require('mongoose');
const Schema = mongoose.Schema;
/**
 * Creating Address Schema Model
 */
const contactSchema = new Schema({
	
	 
	name: {
		type: String,
		trim: true,
		default: ''
	},
	designation: {
		type: String,
		trim: true,
		default: ''
	},
	phone_number: {
		type: String,
		trim: true,
		default: ''
	},
	email: {
		type: String,
		trim: true,
		default: ''
	}
	
},{ timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }});

module.exports = mongoose.model('contact', contactSchema);
