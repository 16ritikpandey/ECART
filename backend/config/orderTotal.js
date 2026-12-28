import mongoose from 'mongoose'
import Product from '../model/productModel.js'

export const DELIVERY_FEE = 40

export class InvalidOrderError extends Error {}

export const buildOrder = async (items) => {
    if (!Array.isArray(items) || items.length === 0) {
        throw new InvalidOrderError('Order has no items')
    }

    for (const item of items) {
        if (!mongoose.isValidObjectId(item?._id)) {
            throw new InvalidOrderError('Invalid product')
        }
        if (!Number.isInteger(item.quantity) || item.quantity < 1) {
            throw new InvalidOrderError('Invalid quantity')
        }
    }

    const products = await Product.find({ _id: { $in: items.map((item) => item._id) } }).lean()
    const productsById = new Map(products.map((product) => [product._id.toString(), product]))

    let amount = DELIVERY_FEE
    const orderItems = items.map(({ _id, size, quantity }) => {
        const product = productsById.get(String(_id))
        if (!product) {
            throw new InvalidOrderError('Product is no longer available')
        }
        if (!product.sizes.includes(size)) {
            throw new InvalidOrderError('Invalid size')
        }
        amount += product.price * quantity
        return { ...product, size, quantity }
    })

    return { items: orderItems, amount }
}
