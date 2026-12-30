import 'dotenv/config'
import app from './app.js'
import connectDb from './config/db.js'

let port = process.env.PORT || 6000

app.listen(port,()=>{
    console.log("Server is running on port:", port)
    connectDb()
})
