/***************************
 * ROUTE CONTROLLER METHODS
 ***************************/
/**
 * All User Controller
 */
const userAuthController = require('./userController/auth');
const userInfoController = require('./userController/users');
const helpInfoController = require('./userController/help');


/**
 * All Admin Controller
 */
const adminAuthController = require('./adminController/auth');
const adminUserController = require('./adminController/user');
const adminContentController = require('./adminController/content');
const adminContactController = require('./adminController/contact')
const adminJobController = require('./adminController/job');
const adminUserjobdetailController = require('./adminController/userjobdetail');
const adminhelpdetailController = require('./adminController/help');
const adminServicedatadetailController = require('./adminController/servicedata');
const adminBannerController = require('./adminController/banner');
module.exports = {
    /**
     * All Admin Contollers
     */
    adminAuth: adminAuthController,
    userInfobyAdmin:adminUserController,
    AdminContentInfo:adminContentController,
    contactInfo:adminContactController,
    JobInfo:adminJobController,
    UserjobdetailInfo:adminUserjobdetailController,
    HelpdetailInfo:adminhelpdetailController,
    ServiceDatadetailInfo:adminServicedatadetailController,
    bannerInfo:adminBannerController,
    /**
     * All User Controllers
     */
    userAuth: userAuthController,
    userInfo: userInfoController,
    helpInfo: helpInfoController,
  


};
