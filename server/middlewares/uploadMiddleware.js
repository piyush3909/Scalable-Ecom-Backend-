
const multer = require('multer')
const AppError = require('../utils/AppError')

const storage = multer.memoryStorage(); //keeping file in ram temorarily before sending to cloudinary

//only allow images
const multerFilter = (req,file,cb) => {
    if(file.mimetype.startsWith('image')) {
        cb(null,true)
    }
    else{
        cb(new AppError('Not an image! Please upload only images', 400), false)
    }
}

const upload = multer({
    storage: storage,
    fileFilter: multerFilter,
    limits: { fileSize: 2 * 1024 * 1024 } //2mb limit
})

//giving only 1 image for a product for now
exports.uploadProductImage = upload.single('image')