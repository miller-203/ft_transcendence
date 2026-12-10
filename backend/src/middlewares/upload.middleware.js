const multer = require("multer");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");


const uploadPath = path.join(__dirname, "../../uploads");
fs.mkdirSync(uploadPath, {recursive: true});

const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, uploadPath);
    },

    filename:(req, file, cb) => {
        cb(null, crypto.randomUUID());
    }
});

function validateFile(data, mimetype){
    
    if (!data)
        return false;

    const pdfSignature = data.subarray(0, 5).toString();
    const pngSignature = data.subarray(0, 8).toString("hex");
    const jpegSignature = data.subarray(0, 3).toString("hex");

    if (mimetype === "application/pdf" && pdfSignature === "%PDF-" )
        return true; 
    if (mimetype === "image/png" && pngSignature === "89504e470d0a1a0a")
        return true;
    if (mimetype === "image/jpeg" && jpegSignature === "ffd8ff")
        return true;
    else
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

const upload = multer({

    storage: storage,
    limits:{
        fileSize: 10 * 1024 * 1024
    },
    fileFilter: (req, file, cb)=>{
        const extension =  path.extname(file.originalname).toLowerCase();

        if ((file.mimetype === "application/pdf" && extension === ".pdf") || 
            (file.mimetype === "image/png" &&  extension === ".png")|| 
            (file.mimetype === "image/jpeg" && ( extension === ".jpeg" || extension === ".jpg"))) 
            cb(null, true); 
        else
        {
            const error = new Error("Invalid file format")
            error.status = 400;
            return cb(error);
        }
    }
});

// Registration avatars are image-only and smaller than lesson attachments.
const avatarUpload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();
        const allowed = (file.mimetype === "image/png" && extension === ".png") ||
            (file.mimetype === "image/jpeg" && [".jpg", ".jpeg"].includes(extension)) ||
            (file.mimetype === "image/webp" && extension === ".webp");
        if (allowed) return cb(null, true);
        const error = new Error("Avatar must be a PNG, JPEG, or WebP image");
        error.status = 400;
        return cb(error);
    },
});

function validateAvatarContent(req, res, next) {
    if (!req.file) return next();
    fs.readFile(req.file.path, (error, data) => {
        if (error) {
            return fs.unlink(req.file.path, () => next(error));
        }
        const type = req.file.mimetype;
        const valid = (type === "image/png" && data.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") ||
            (type === "image/jpeg" && data.subarray(0, 3).toString("hex") === "ffd8ff") ||
            (type === "image/webp" && data.subarray(0, 4).toString() === "RIFF" && data.subarray(8, 12).toString() === "WEBP");
        if (valid) return next();
        fs.unlink(req.file.path, (unlinkError) => {
            if (unlinkError) return next(unlinkError);
            return res.status(400).json({ error: "Invalid avatar image content" });
        });
    });
}

module.exports={
    upload, validateFileContent, uploadPath, avatarUpload, validateAvatarContent
}
