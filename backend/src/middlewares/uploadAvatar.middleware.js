const multer = require("multer");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const avatarPath = path.join(__dirname, "../../uploads/avatar");
fs.mkdirSync(avatarPath, {recursive: true});

function validateFile(data, mimetype){
    
    if (!data)
        return false;
    const pngSignature = data.subarray(0, 8).toString("hex");
    const jpegSignature = data.subarray(0, 3).toString("hex");

    if (mimetype === "image/png" && pngSignature === "89504e470d0a1a0a")
        return true;
    if (mimetype === "image/jpeg" && jpegSignature === "ffd8ff")
        return true;

    return false;
}

function validateFileContent(req, res, next)
{
    if (!req.file)
        return res.status(400).json({
            error: "File is required"     
        });
    fs.readFile(req.file.path, (err, data) => {
        if (err)
        {
            fs.unlink(req.file.path, (deleteErr) => {
                if (deleteErr)
                    return next(deleteErr);
                return next(err); 
            });
            return;
        }

        if (validateFile(data, req.file.mimetype)) 
            return next();

        fs.unlink(req.file.path, (err) => {
            if (err) 
                return next(err);

            return res.status(400).json({
                error: "Invalid file content"
            });
        });

    });
}

const storage = multer.diskStorage({


    destination: (req, file, cb)=>{
        cb(null, avatarPath);
    },
    filename: (req, file, cb)=>{
        const extension = path.extname(file.originalname).toLowerCase();
        cb(null, `${crypto.randomUUID()}${extension}`);
    }
})

const upload = multer({

    storage: storage,

    limits: {
        fileSize: 2 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {

        const extension = path.extname(file.originalname).toLowerCase();
    if ((file.mimetype === "image/png" && extension === ".png") ||
        (file.mimetype === "image/jpeg" &&
            (extension === ".jpeg" || extension === ".jpg")))
        cb(null, true);
    else {
        const error = new Error("Invalid file format");
        error.status = 400;
        return cb(error);
    }
    }
})

module.exports = {
    upload, avatarPath, validateFileContent
}