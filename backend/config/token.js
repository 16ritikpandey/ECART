import jwt from "jsonwebtoken"

const sign = (payload) => jwt.sign(payload, process.env.JWT_SECRET, {expiresIn:"7d"})

export const genToken = (userId) => sign({userId})

export const genAdminToken = (email) => sign({email, role:"admin"})
