'use strict';

/***********************************************
 * SERVICE FOR HANDLING MONGODB QUERIES
 ***********************************************/
module.exports = {
	

	User: require('./user.service'),
	Verification: require('./verification.service'),
	AdminVerification:require('./admin.verification.service'),
	Admin: require('./admin.service'),
	Content:require("./content.service"),
	Contact:require("./contact.service"),
	Job:require("./job.service"),
	userjobdetail:require("./userjobdetail.service"),
	AdminServicedatadetail:require("./servicedata"),
	help:require("./help.service"),
	Banner:require("./banner.service"),
	helpinfo:require("./helpinfo.service"),
};
