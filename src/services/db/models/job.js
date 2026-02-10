'use strict';
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Service Schema Model
 */
const ServiceSchema = new Schema(
  {
    price: {
      type: String,
      default:""
    },
    service_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'servicedata',
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Admin Job Schema Model
 */
const AdminJobSchema = new Schema({
  client_name: {
    type: String,
    default: '',
    trim: true,
  },
  client_email: {
    type: String,
    required: true,
    trim: true,
  },
  client_phone_number: {
    type: String,
    trim: true,
  },
  address: {
    type: String,
    default: '',
  },
  property_name: {
    type: String,
    required: true,
  },
  zone: {
    type: String,
    default: '',
    // enum: ['EAST', 'WEST', 'NORTH', 'SOUTH'],
  
  },
  color: {
    type: String,
    default: '',
  },
  order: {
    type: Number,
    default: 0,
  },
  services: {
    type: [ServiceSchema],
    validate: {
      validator: function (services) {
        // Customize your validation logic here
        // For example, you might check if services array is not empty
        return services.length > 0;
      },
      message: 'At least one service is required',
    },
  },
},
{
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
});

module.exports = mongoose.model('Jobs', AdminJobSchema);
