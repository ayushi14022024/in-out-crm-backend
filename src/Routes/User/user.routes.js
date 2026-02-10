const Router = require('express').Router();
const multer = require('multer');
const storage = multer.diskStorage({
    destination: './public/profileImage', // Destination folder
    filename: (req, file, cb) => {
      
      cb(null, `${file.originalname}`);
    }
  });
  
  const upload = multer({ storage });
/**
 * All Controllers
 */
const userAuthController = require('../../controller').userAuth;
const userInfoController = require('../../controller').userInfo;
const helpInfoController = require('../../controller').helpInfo;
/**
 * All Middlewares
 */
const userAuthenticated = require('../../services/middleware/userAuthenticate');
const verificationAuthenticated = require('../../services/middleware/verification');
const userValidationSchema = require('../../validation').authSchema;
const userInfoValidationSchema = require('../../validation').userInfoSchema;
const helpInfoValidationSchema = require('../../validation').HelpSchema;
const validationMiddleware = require('../../utils/validationMiddleware');
const multerService = require('../../services/multer');
const UserjobDetailValidationbyAdminSchema = require("../../validation").UserJobDetailSchema;


module.exports = () => {

    /***************************
     * UPLOAD FILE ROUTES 
     ***************************/
   
    // Router.post('/user/upload',multerService.uploadFile(['file']).single('file'), (req, res) => {
    //     return res.send(req.file.location);
    // });
    


    /***************************
     * START UNAUTHORIZED ROUTES
     ***************************/
     /**
     * ProductDetails(product,brand,color and font) Route
     * */
    /*
     **Login and Signup Route
     */
    Router.post(
        '/user/login',
        validationMiddleware(userValidationSchema.login, 'body'),
        userAuthController.login
    );

    // Router.post(
    //     '/user/signup',
    //     validationMiddleware(userValidationSchema.signup, 'body'),
    //     userAuthController.signup
    // );
    Router.post(
        '/user/forgot/password',
        validationMiddleware(userValidationSchema.forgotPassword, 'body'),
        userAuthController.forgotPassword
    );
    Router.post(
        '/user/reset/password', [
            validationMiddleware(userValidationSchema.resetPassword, 'body'),
        ],
        userAuthController.resetPassword
    );
    
    /**
     * Social Login
     */
    // Router.post(
    //     '/user/social/login',
    //     validationMiddleware(userValidationSchema.socialLogin, 'body'),
    //     userAuthController.socialLogin
    // );
    /**
     * Email verification Route
     */
    Router.post(
        '/email/u/verification', 
            validationMiddleware(userValidationSchema.verifyOTP, 'body'),
          
        userAuthController.verifyOTP
    );

    Router.post(
        '/reg/email/u/verification',
        validationMiddleware(userValidationSchema.resendEmailVerification, 'body'),
        userAuthController.resendEmailVerification
    );
    

   /**
     * Mobile verification Route
     * */
    Router.post(
        '/user/resend/otp/verification',
        userAuthController.resendOtp
    );

 /**
     * Help Route
     * */
 Router.get("/user/helpInfo", helpInfoController.helpInfo);  
 

    /****************************
     * END OF UNAUTHORIZED ROUTES
     ****************************/

    /**********************
     * AUTHORIZED ROUTES
     **********************/
    /**
     * Middlerware for Handling Request Authorization
     */
    // Router.post('/user/add-category',[multerService.uploadFile('file').single('category_logo')], userCategoryController.addCategory);
    
    
    
    Router.use('/', userAuthenticated);
  
    /**
     * Routes for handling user profile
     */
    Router.get('/user/getallmyjobs/:_id',userInfoController.my_all_jobs);   //_id for user(Employee)
    Router.get('/user/getProfile', userInfoController.getProfile);
    Router.put('/user/update_profile',  validationMiddleware(userInfoValidationSchema.updateProfile, 'body'), userInfoController.updateProfile);
    Router.put('/user/deleteAccount',  validationMiddleware(userInfoValidationSchema.user_deleteAccount, 'body'),userInfoController.deleteAccount);
    Router.put('/user/change_password', validationMiddleware(userInfoValidationSchema.changePassword, 'body'), userInfoController.changePassword);
    Router.post('/user/uploadProfileLogo',upload.any('avatar',1),  userInfoController.uploadProfilelogo)

    Router.post("/user/help", validationMiddleware(helpInfoValidationSchema.user_help, "body"), helpInfoController.Help);

    Router.post('/user/Inpunch_detail/:_id',validationMiddleware(UserjobDetailValidationbyAdminSchema.user_In_Punchdetail, "body"),userInfoController.In_punch_detail);  //_id for job
    Router.put('/user/Outpunch_detail/:_id',validationMiddleware(UserjobDetailValidationbyAdminSchema.user_Out_Punchdetail, "body"),userInfoController.Out_punch_detail);  //_id for UserjobDetail
    Router.get('/user/check_punch_status/:_id',userInfoController.check_punch_status);  //_id for job
    Router.get('/user/get_service_category/:_id',userInfoController.get_service_category);   
    
    /**************************
     * END OF AUTHORIZED ROUTES
     **************************/
    return Router;
};