'use strict';
const sgMail = require('@sendgrid/mail');
const config = require('../../config/environments');
const nodemailer = require("nodemailer");

sgMail.setApiKey(config.emailServiceInfo.senderEmail);

const AWS = require("aws-sdk");
module.exports = {
	sendEmail: async (emailBody) => {
		console.log('\n\n\n 111111',emailBody);
		try {
			// send mail with defined transport object
			let emailInfo = {
				from: 'iamnotpresidentofindia@gmail.com', // sender address
				to: emailBody.recipientsAddress, // list of receivers
				subject: emailBody.subject, // Subject line
				html: emailBody.body
			};
			 // Create Nodemailer transporter
			 const transport = nodemailer.createTransport({
				service: 'Gmail',
				auth: {
				  user: 'iamnotpresidentofindia@gmail.com',
				  pass: 'vtaehvwrwclmspai',
				},
			  });
			  
			 transport.sendMail(emailInfo);

			//sgMail.send(emailInfo);
			return true;
		}
		catch(error) {
			console.log('\n\n\n 3434343',error.message);
			return error;
		}
	},
	sendSignupEmail:async (emailBody) => {
		try {
			// send mail with defined transport object
			let emailInfo = {
				from: 'support@mishmash.com', // sender address
				to: emailBody.recipientsAddress, // list of receivers
				subject: emailBody.subject, // Subject line
				html: emailBody.body
			};
			sgMail.send(emailInfo);
			return true;
		}
		catch(error) {
			return error;
		}
	},

	sendOtp: async (mobileNo, msg) => {
		return new AWS.SNS({ apiVersion: "2020-6-10" })
			.publish({
				Message: msg,
				PhoneNumber: "+91" + mobileNo,
			})
			.promise();
	}
};
