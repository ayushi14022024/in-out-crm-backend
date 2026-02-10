'use strict';
const mongoose = require('mongoose');
const Schema = mongoose.Schema;
/**
 * Creating Address Schema Model
 */
const servicedataSchema = new Schema({
	
	name: {
		type: String,
		trim: true,
		default: ''
	},
	service_number: {
		type: String,
		trim: true,
		default: ''
	},
	// price: {
	// 	type: String,
	// 	trim: true,
	// 	default: ''
	// }
	
},{ timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }});

module.exports = mongoose.model('servicedata', servicedataSchema);
