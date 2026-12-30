import Order from '../model/orderModel.js'
import User from '../model/userModel.js'

export const DEMO_EMAIL = 'demo@ecart.example'
export const MAX_DEMO_ORDERS = 5

export const demoAddress = {
    firstName: 'Demo',
    lastName: 'User',
    email: DEMO_EMAIL,
    street: '1 Sample Street',
    city: 'New Delhi',
    state: 'Delhi',
    pinCode: '110001',
    country: 'India',
    phone: '0000000000'
}

export const resetDemoUser = () => User.findOneAndUpdate(
    { email: DEMO_EMAIL },
    { $set: { name: 'Demo User', cartData: {} }, $unset: { password: 1 } },
    { new: true, upsert: true }
)

export const removeOldDemoOrders = async (userId) => {
    const oldOrders = await Order.find({ userId }).sort({ date: -1 }).skip(MAX_DEMO_ORDERS).select('_id')
    await Order.deleteMany({ userId, _id: { $in: oldOrders.map((order) => order._id) } })
}
