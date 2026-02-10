"use strict";
const mongoose = require("mongoose");
const Schema = mongoose.Schema;
/**
 * Creating Category Schema Model
 */
const helpinfoSchema = new Schema(
  {
  contact_number: {
        type: String,
        required: true
        
    },
  email_id: {
      type: String,
      required: true
    }
  },
);
module.exports = mongoose.model("Helpinfo", helpinfoSchema);