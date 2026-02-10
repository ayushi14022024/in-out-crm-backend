/**
 * JOI Validation Schemas
 */
module.exports = {
	authSchema: require('./schemas/auth'),
	userInfoSchema: require('./schemas/user'),
	adminSchema: require('./schemas/admin'),
	adminInfoSchema:require('./schemas/admin.auth'),
	ContactSchema: require('./schemas/contact'),
	ServceDataSchema: require('./schemas/servicedata'),
	JobSchema: require('./schemas/job'),
	UserJobDetailSchema: require('./schemas/userjobdetail'),
	HelpSchema: require('./schemas/help'),
};
