require('dotenv').config()

/*************************
 * ENVIRONMENT VARIABLES 
 **************************/
module.exports = {
    databaseUrl:'',
  
// databaseUrl: 'mongodb://0.0.0.0:27017/my_storage',

    BaseUrl: '',

    jwtTokenInfo: {
        secretKey: '',
        issuer: '',
        audience: '',
        algorithm: '',
        expiresIn: ''
    },
    adminJwtTokenInfo: {
        secretKey: '',
        issuer: '',
        audience: '',
        algorithm: '',
        expiresIn: ''
    },
    emailTokenInfo: {
        secretKey: '',
        issuer: '',
        audience: '',
        algorithm: '',
        expiresIn: ''
    },
    mobileTokenInfo: {
        secretKey: '',
        issuer: '',
        audience: '',
        algorithm: '',
        expiresIn: ''
    },
    passwordResetTokenInfo: {
        secretKey: '',
        issuer: '',
        audience: '',
        algorithm: '',
        expiresIn: ''
    },
    emailServiceInfo: {
        senderEmail: '',
        senderPassword: '',
        service: ''
    },

   
    bcrypt: {
        saltValue: 8
    },
    crypto: {
        secretKey: '&Descryption'
    },
    aws: {
        accessKeyId: '',
        secretAccessKey: '',
        region: '',
        s3Bucket: '',
        s3AvatarBucket: ''
    },
    socialLogin: {
        google_client_id: '',
        facebook_client_id: '',
        facebook_client_secret: ''
    },
   
    upload_path: 'public/uploads',
    /**
     * Payumoney setup
     * */
};