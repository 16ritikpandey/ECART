import jwt from 'jsonwebtoken'

const isAuth = (req,res,next) => {
    const {token} = req.cookies
    if(!token){
        return res.status(401).json({message:"user does not have token"})
    }

    let payload
    try {
        payload = jwt.verify(token,process.env.JWT_SECRET)
    } catch {
        return res.status(401).json({message:"user does not have a valid token"})
    }

    if(!payload.userId){
        return res.status(401).json({message:"user does not have a valid token"})
    }
    req.userId = payload.userId
    req.isDemo = payload.demo === true
    next()
}

export default isAuth
