'use strict';
const mongoose = require('mongoose');
const Schema = mongoose.Schema;
/**
 * Creating Verification Schema Model
 */
const UserJobDetailSchema = new Schema({
punch_in_key: {
                type: String,
                enum: ["1", "2"],
                default: "1"
              },
user_in_time: {
        type: String,
        default: '',
        trim: true,
	},
user_out_time: {
        type: String,
        default: '',
        trim: true,
	},
user_in_date: {
                type: Date,
                default: '',
                trim: true,
                },
user_out_date: {
                type: Date,
                default: '',
                trim: true,
                },
in_time_job_location:{
        type: String,
        default: '',
        trim: true,
        
    },
out_time_job_location:{
        type: String,
        default: '',
        trim: true,
        
    },

job_id:{
  
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Jobs'
  
},
service_id:{
  
        type: mongoose.Schema.Types.ObjectId,
        ref: 'servicedata'
  
},
user_id:{
        
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Users'
},
deletepunch_status:{
        type: Boolean,
        default: false
    }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });
 
module.exports = mongoose.model('UserJobDetail', UserJobDetailSchema);
