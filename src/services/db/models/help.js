"use strict";
const mongoose = require("mongoose");
const Schema = mongoose.Schema;
/**
 * Creating Category Schema Model
 */
const helpSchema = new Schema(
  
  {
     
	name: {
		type: String,
		trim: true,
		default: ''
	},
   email: {
        type: String,
        required: true
        
    },
    query: {
      type: String,
      required: true
    },
  
    read: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);
module.exports = mongoose.model("Help", helpSchema);