import mongoose from "mongoose";

mongoose.connection.on("disconnected", () => console.log("MONGO DISCONNECTED"))
mongoose.connection.on("error", (err) => console.error("MONGO ERROR:", err.message))

const connectDb = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URL, { serverSelectionTimeoutMS: 15000 })
        console.log("DB connected:", mongoose.connection.host)
    } catch (error) {
        console.error("DB error:", error.message)
    }
}
export default connectDb