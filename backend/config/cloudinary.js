import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs'


const uploadOnCloudinary = async (filePath) => {
    cloudinary.config({ 
        cloud_name: process.env.CLOUDINARY_NAME, 
        api_key: process.env.CLOUDINARY_API_KEY , 
        api_secret: process.env.CLOUDINARY_API_SECRET 
    });

    console.log("Cloud config check:", process.env.CLOUDINARY_NAME, process.env.CLOUDINARY_API_KEY ? "KEY_OK" : "KEY_MISSING")

    try {
        if(!filePath){
        return null
    }
    const uploadResult = await cloudinary.uploader.upload(filePath)
    fs.unlinkSync(filePath)
    return uploadResult.secure_url

    
        
    } catch (error) {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath)
        }
        console.log("Cloudinary upload error:", error)
        throw error
    }
    
}
export default uploadOnCloudinary