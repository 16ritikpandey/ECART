import User from "../model/userModel.js";
import validator from "validator"
import bcrypt from "bcryptjs"
import { genToken, genAdminToken, genDemoToken } from "../config/token.js";
import { verifyGoogleToken } from "../config/firebase.js"
import { DEMO_EMAIL, resetDemoUser } from "../config/demo.js"

const isProd = process.env.NODE_ENV === "production"

const setTokenCookie = (res,token,days) => res.cookie("token",token,{
    httpOnly:true,
    secure: isProd,
    sameSite: isProd ? "None" : "Lax",
    maxAge: days * 24 * 60 * 60 * 1000
})

const publicUser = ({_id,name,email}) => ({_id,name,email})

const isText = (...values) => values.every((value) => typeof value === "string" && value)


export const registration = async (req,res) => {
  try {
    const {name , email, password} = req.body;
    if(!isText(name,email,password)){
        return res.status(400).json({message:"Name, email and password are required"})
    }
    if(email.toLowerCase() === DEMO_EMAIL){
        return res.status(400).json({message:"This email is reserved for the demo account"})
    }
    const existUser = await User.findOne({email})
    if(existUser){
        return res.status(400).json({message:"User already exist"})
    }
    if(!validator.isEmail(email)){
         return res.status(400).json({message:"Enter valid Email"})
    }
    if(password.length < 8){
        return res.status(400).json({message:"Enter Strong Password"})
    }
    let hashPassword = await bcrypt.hash(password,10)

    const user = await User.create({name,email,password:hashPassword})
    let token = genToken(user._id)
    setTokenCookie(res,token,7)
    return res.status(201).json(publicUser(user))
  } catch (error) {
    console.error("registration error:", error)
    return res.status(500).json({message:`registration error ${error}`})
  }
    
}


export const login = async (req,res) => {
    try {
        let {email,password} = req.body;
        if(!isText(email,password)){
            return res.status(400).json({message:"Email and password are required"})
        }
        let user = await User.findOne({email}) 
        if(!user){
            return res.status(404).json({message:"User is not Found"})
        }
        if(!user.password){
            return res.status(400).json({message:"Login with Google for this account"})
        }
        let isMatch = await bcrypt.compare(password,user.password)
        if(!isMatch){
            return res.status(400).json({message:"Incorrect password"})
        }
        let token = genToken(user._id)
        setTokenCookie(res,token,7)
    return res.status(201).json(publicUser(user))

    } catch (error) {
         console.error("login error:", error)
    return res.status(500).json({message:`Login error ${error}`})
        
    }
    
}
export const logOut = async (req,res) => {
try {
    res.clearCookie("token",{httpOnly:true,secure:isProd,sameSite:isProd ? "None" : "Lax"})
    return res.status(200).json({message:"logOut successful"})
} catch (error) {
    console.error("logOut error:", error)
    return res.status(500).json({message:`LogOut error ${error}`})
}
    
}


export const googleLogin = async (req,res) => {
    try {
        let googleUser
        try {
            googleUser = await verifyGoogleToken(req.body.idToken)
        } catch (error) {
            console.error("Google token rejected:", error.message)
            return res.status(401).json({message:"Google login could not be verified"})
        }
        let {name , email} = googleUser
        let user = await User.findOne({email}) 
        if(!user){
          user = await User.create({
            name,email
        })
        }
       
        let token = genToken(user._id)
        setTokenCookie(res,token,7)
    return res.status(200).json(publicUser(user))

    } catch (error) {
         console.error("googleLogin error:", error)
    return res.status(500).json({message:`googleLogin error ${error}`})
    }
    
}


export const demoLogin = async (req,res) => {
    try {
        const user = await resetDemoUser()
        setTokenCookie(res,genDemoToken(user._id),1)
        return res.status(200).json(publicUser(user))
    } catch (error) {
        console.error("demoLogin error:", error)
        return res.status(500).json({message:"Demo login failed"})
    }
}


export const adminLogin = async (req,res) => {
    try {
        let {email , password} = req.body
        if(isText(email,password) && email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD){
        let token = genAdminToken(email)
        setTokenCookie(res,token,1)
    return res.status(200).json({message:"Admin login successful"})
        }
        return res.status(400).json({message:"Invalid credentials"})

    } catch (error) {
        console.error("AdminLogin error:", error)
    return res.status(500).json({message:`AdminLogin error ${error}`})
        
    }
    
}
