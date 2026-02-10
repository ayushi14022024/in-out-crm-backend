'use strict';
const config = require('../../config/environments');
module.exports = {
	emailVerification: (data) => {
            let templateBody = `<h5>Hey ${data.name},</h5>
            <h4>Welcome to Structure,</h4>
            <br>Click the link below to verify you email address!
            <br><a style="text-decoration:none;line-height:100%;background:#7289DA;color:white;font-family:Ubuntu, Helvetica, Arial, sans-serif;font-size:15px;font-weight:normal;text-transform:none;margin:0px;" target="_blank" href='${config.BaseUrl}/api/v1/email/u/verification?type=${data.type}&token=${data.token}'>Verify Your Email</a>
            <br><p>This link will expire in 1 hour, so be sure to use it right away. Once you verify your email address, continue to log in.
            If you did not make this request, please ignore this email.</p>
            <br>Regards</br>
            <br>Team Structure</br>`;
		return templateBody; 
	},

      otpVerification: (data) => {
            let templateBody = `<h3>Hey ${data.name},</h5>
            <h4>Welcome to E-Commerce App,</h4>
            <br>Please use below OTP to verify your email ID<br><br>
            <h3><b>${data.otp}</b></h3>
            <br><p>This OTP will expire in 5 mins, so be sure to use it right away. Once you verify your email address, continue to log in.
            If you did not make this request, please ignore this email.</p>
            <br>Regards</br>
            <h4><br>Sandeep Singh</br><h4>
            <h4><br>Tech Lead</br></h4>`;
		return templateBody; 
	},
	passwordReset: (data) => {
		let templateBody = `<h2>Hey there,</h2><br>Click the link below to change your password!
            <br><a style="text-decoration:none;line-height:100%;background:#7289DA;color:white;font-family:Ubuntu, Helvetica, Arial, sans-serif;font-size:15px;font-weight:normal;text-transform:none;margin:0px;" target="_blank" href='${config.BaseUrl}/api/v1/reset/password/${data.token}'>Change Password</a>
            <br><p>This link will expire in 1 hour, so be sure to use it right away. Once you change your password, remember to log in again with your new password to continue using your account.
            If you did not make this request, please ignore this email.</p>
            <br>Regards</br>
            <br>Team Structure</br>`;
		return templateBody;
	},
	contactUs: (data) => {
		let templateBody = `<h4>Hey Admin,</h4>you have got mail from one of your user!
            <br>from,
            <br>name:${data.name},
            <br>email:${data.email},
            <br>phone:${data.phone},
            <br>Message:<p>${data.message}</p>`;
		return templateBody;
      },
      uploadArt: (data) => {
            let templateBody = `<p>Dear ${data.name},</p>
            <h4 style="text-align: center">“Tamper-Proof Authenticity Proof”</h4>
            <br>
            <br>Title: ${data.title},
            <br>Name: ${data.name},
            <br>Proof of Ownership/Blockchain Proof: <a href="${data.proof}">${data.proof}</a>,
            <br>Art Type: ${data.type}
            <br>Issued By
            <br>Team Structure</p>`;
		return templateBody;  
      },
      buyArt: (data) => {
            let templateBody = `<p>Dear ${data.name},</p>
            <h4 style="text-align: center">“Tamper-Proof Ownership Proof”</h4>
            <br>
            <br>Title: ${data.title},
            <br>Name: ${data.name},
            <br>Proof of Ownership/Blockchain Proof: <a href="${data.proof}">${data.proof}</a>,
            <br>Art Type: ${data.type}
            <br>Issued By
            <br>Team Structure</p>`;
		return templateBody;  
      },
      
};