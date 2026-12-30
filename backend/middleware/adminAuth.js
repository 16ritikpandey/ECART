import jwt from 'jsonwebtoken'

const adminAuth = (req,res,next) => {
    const {token} = req.cookies
    if(!token) {
        return res.status(401).json({message:"Not Authorized Login Again"})
    }

    let payload
    try {
        payload = jwt.verify(token,process.env.JWT_SECRET)
    } catch {
        return res.status(401).json({message:"Not Authorized Login Again, Invalid token"})
    }

    if(payload.role !== "admin"){
        return res.status(403).json({message:"Admin access only"})
    }
    req.adminEmail = payload.email
    next()
}

export default adminAuth
