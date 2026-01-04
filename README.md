The frontend is just bare minimum to test the features of the backend API's. If anyone is interested to make the frontend they can try it. I have mentioned the .env files that will be needed in the backend.

install mongoose,nodemon,dotenv,bcrypt,jsonwebtokens,nodemailer,multer,mailtrap,express   in the backend.  FEEL FREE TO MAKE MAKE ANY CHANGES (btw good one only).

PORT = 
MONGO_URL = 
JWT_SECRET = 
JWT_EXPIRES_IN = 
REFRESH_SECRET = 
REFRESH_EXPIRES_IN = 
REDIS_URL = 
CLOUDINARY_NAME = 
CLOUDINARY_API_KEY = 
CLOUDINARY_API_SECRET = 

//this is nothing but the object id of the admin that is in the MongoDb. You can create any user using Postman/Thunderclient and then go to the db and change his role to Admin and copy his ObjectId and paste it here
ADMIN_ID = 

//this is just Mailtrap smtp apis. Go and make a mailtrap account and get the api's from there.
EMAIL_HOST =
EMAIL_PORT =
EMAIL_USERNAME = 
EMAIL_PASSWORD = 
EMAIL_FROM = 
