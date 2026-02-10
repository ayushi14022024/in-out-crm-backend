const Router = require("express").Router();
/**
 * Controllers
 */
const adminAuthController = require("../../controller").adminAuth;
const adminUserController = require("../../controller").userInfobyAdmin;
const adminContentController = require("../../controller").AdminContentInfo;
const adminContactController = require("../../controller").contactInfo;
const adminJobController = require("../../controller").JobInfo;
const adminUserjobdetailController = require("../../controller").UserjobdetailInfo;
const adminHelpdetailController = require("../../controller").HelpdetailInfo;
const adminServiceDatadetailController = require("../../controller").ServiceDatadetailInfo;
const adminBannerController = require("../../controller").bannerInfo;
/**
 * multer
 */
const multerService = require('../../services/multer');
const fs = require('fs');
const path = require('path');
/**
 * Middlewares
 */
const adminAuthenticated = require("../../services/middleware/adminAuthenticate");
const adminValidationSchema = require("../../validation").adminSchema;
const jobValidationbyAdminSchema = require("../../validation").JobSchema;
const UserjobDetailValidationbyAdminSchema = require("../../validation").UserJobDetailSchema;
const adminAuthValidationSchema = require("../../validation").adminInfoSchema;
const userValidationbyAdminSchema = require("../../validation").userInfoSchema;
const contactValidationbyAdminSchema = require("../../validation").ContactSchema;
const ServicedataValidationbyAdminSchema = require("../../validation").ServceDataSchema;
const validationMiddleware = require("../../utils/validationMiddleware");

module.exports = () => {
    /**
     * Login Route
     */
    Router.post("/login", validationMiddleware(adminValidationSchema.login, "body"), adminAuthController.login);
    Router.post('/admin/forgot/password', validationMiddleware(adminAuthValidationSchema.forgotPassword, 'body'), adminAuthController.forgotPassword);
    Router.post('/admin/reset/password', [validationMiddleware(adminAuthValidationSchema.resetPassword, 'body'),], adminAuthController.resetPassword);
    Router.post('/admin/verifyotp', adminAuthController.verifyOTP);
/**
     * User Route
     */
    Router.get("/admin/get-all-user", adminUserController.getAlluser);
    Router.get("/admin/get-user-profile/:_id", adminUserController.getSingleUser);
    Router.post("/admin/add-user", validationMiddleware(userValidationbyAdminSchema.addProfilebyAdmin, "body"), adminUserController.addUserProfile);
    Router.put("/admin/update-user/:_id", validationMiddleware(userValidationbyAdminSchema.updateProfilebyAdmin, "body"), adminUserController.updateUserProfile);
    Router.get("/admin/get-all-deleted-user", adminUserController.getAllDeletedUser);
    Router.put("/admin/delete-user/:_id", adminUserController.deleteUserAccount);
    Router.put("/admin/restore-user/:_id", adminUserController.restoreUserAccount);


          /**
    * Banner Route  ``````
  */
  Router.get("/admin/get-all-banner", adminBannerController.getallbanner);
  Router.get("/admin/get-banner/:_id", adminBannerController.getBanner);
  // Router.post("/admin/add/banner", multerService.uploadFile(["banner"]).single('banner'), adminBannerController.add_admin_banner);
  Router.put('/admin/update/banner/:_id', multerService.uploadFile(["banner"]).single('banner'), adminBannerController.update_admin_banner);

           /**
     * Content Route
     */
           Router.post("/admin/add/content", adminContentController.add_admin_Content);
           Router.get("/admin/getallcontent", adminContentController.get_admin_allContent);
           Router.get("/admin/getsinglecontent/:_id", adminContentController.get_admin_single_Content);
           Router.delete("/admin/deletecontent/:_id", adminContentController.delete_admin_Content);
           Router.put('/admin/update/content/:_id', adminContentController.update_admin_Content);
           

             /**
     * Contact Route
     */
      Router.get("/admin/get-all-contact", adminContactController.get_all_admin_contact);
      Router.post("/admin/add/contact", validationMiddleware(contactValidationbyAdminSchema.add_contact, "body"), adminContactController.add_admin_Contact);
      Router.get("/admin/getsinglecontact/:_id", adminContactController.get_admin_single_Contact);
      Router.put('/admin/update/contact/:_id', validationMiddleware(contactValidationbyAdminSchema.update_contact, "body"), adminContactController.update_admin_Contact);
      Router.delete("/admin/delete/contact/:_id", adminContactController.delete_contact_Account);      
           

// Privacy Policy


Router.get('/privacyPolicy', (req, res) => {
  // Read the index.html file
  const filePath = path.join(__dirname, 'index.html');
  console.log(filePath);
  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) {
      // If there's an error reading the file, send an error response
      res.status(500).send('Error reading index.html file');
      return;
    }
    // Read the style.css file
    const styleFilePath = path.join(__dirname, 'style.css');
    fs.readFile(styleFilePath, 'utf8', (err, styleData) => {
      if (err) {
        // If there's an error reading the CSS file, send an error response
        res.status(500).send('Error reading style.css file');
        return;
      }
      // Set the Content-Type header to indicate that the response is HTML
      res.setHeader('Content-Type', 'text/html');
      // Send the HTML content with the linked CSS file
      // You can inject the CSS content into the HTML using <style> tag or link it directly
      res.send(data.replace('</head>', `<link rel="stylesheet" type="text/css" href="/style.css"></head>`));
    });
  });
});



      /**
     * Job Route
     */
      Router.post("/admin/add/job", validationMiddleware(jobValidationbyAdminSchema.add_job, "body"), adminJobController.add_admin_job);
      Router.get("/admin/getalljob", adminJobController.get_admin_alljob);
      Router.get("/admin/getsinglejob/:_id", adminJobController.get_admin_single_job);
      Router.delete("/admin/deletejob/:_id", adminJobController.delete_admin_job);
      Router.put('/admin/update/job/:_id', validationMiddleware(jobValidationbyAdminSchema.update_job, "body"), adminJobController.update_admin_job);
      Router.post("/admin/updateorder/job", adminJobController.update_order_job);

         /**
     * servicedata Route
     */
         Router.get("/admin/getallservicedata", adminServiceDatadetailController.get_all_admin_Servicedata);
         Router.post("/admin/add/servicedata", validationMiddleware(ServicedataValidationbyAdminSchema.add_servicedata, "body"), adminServiceDatadetailController.add_admin_Servicedata);
         Router.get("/admin/getsingleservicedata/:_id", adminServiceDatadetailController.get_admin_single_Servicedata);
         Router.put('/admin/update/servicedata/:_id', validationMiddleware(ServicedataValidationbyAdminSchema.update_servicedata, "body"), adminServiceDatadetailController.update_admin_Servicedata);
         Router.delete("/admin/delete/servicedata/:_id", adminServiceDatadetailController.delete_Servicedata_Account);      
              
   
       /**
     * UserJobDetail Route
     */
       Router.post("/admin/add/userjobdetail", validationMiddleware(UserjobDetailValidationbyAdminSchema.add_userjobdetail, "body"), adminUserjobdetailController.add_admin_userjobdetail);
       Router.get("/admin/getalluserjobdetail", adminUserjobdetailController.get_admin_alluserjobdetail);
      Router.get("/admin/getalluserjob2monthdetail", adminUserjobdetailController.get_admin_alluserjob2monthsdetail);
       Router.get("/admin/getsingleuserjobdetail/:_id", adminUserjobdetailController.get_admin_single_userjobdetail);
       Router.delete("/admin/deleteuserjobdetail/:_id", adminUserjobdetailController.delete_admin_userjobdetail);
       Router.put('/admin/update/userjobdetail/:_id', validationMiddleware(UserjobDetailValidationbyAdminSchema.update_userjobdetail, "body"), adminUserjobdetailController.update_admin_userjobdetail);
        
      //  report generate
       Router.post("/admin/generate_report", adminUserjobdetailController.get_admin_report_generate);


       /**
     * Help Route
     */  
       Router.get("/admin/getallHelpetailDashboard", adminHelpdetailController.get_admin_all_Help_dashboard);
       Router.get("/admin/getallHelpetail", adminHelpdetailController.get_admin_all_Help);
       Router.get("/admin/getsinglehelpdetail/:_id", adminHelpdetailController.get_admin_single_Help);
       Router.delete("/admin/deletehelpdetail/:_id", adminHelpdetailController.delete_admin_Help);
     

   

       /**
     * Middlerware for Handling Request Authorization
     */
    Router.use("/", adminAuthenticated);
    // Router.get("/get-all-admin", adminAuthController.getAlladmin);
    Router.get("/get-admin", adminAuthController.getSingleAdmin);
    Router.put("/update-admin", validationMiddleware(adminValidationSchema.update_admin, "body"), adminAuthController.updateAdmin);
    Router.put("/changepassword-admin", validationMiddleware(adminValidationSchema.changepassword_admin, "body"), adminAuthController.changepasswordAdmin);
    Router.post("/user_inactive_byAdmin/:_id",validationMiddleware(adminValidationSchema.admin_deleteUserAccount, "body"),  adminAuthController.delete);



    /**************************
     * END OF AUTHORIZED ROUTES
     **************************/





    return Router;
};





 