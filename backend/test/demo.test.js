import { after, afterEach, before, describe, it, mock } from 'node:test'
import assert from 'node:assert/strict'
import { cookieToken, customerToken, startServer } from './helpers.js'
import { DEMO_EMAIL, demoAddress, MAX_DEMO_ORDERS } from '../config/demo.js'
import Order from '../model/orderModel.js'
import Product from '../model/productModel.js'
import User from '../model/userModel.js'

const demoUser = { _id: '64b0000000000000000000d1', name: 'Demo User', email: DEMO_EMAIL }
const shirt = { _id: '64b0000000000000000000a1', name: 'Shirt', price: 500, sizes: ['M'] }
const order = {
    items: [{ _id: shirt._id, size: 'M', quantity: 1 }],
    address: { firstName: 'Real', street: 'Real Street' }
}

describe('demo account', () => {
    let server

    before(async () => {
        server = await startServer()
    })
    after(() => server.close())
    afterEach(() => mock.restoreAll())

    const demoToken = async () => {
        mock.method(User, 'findOneAndUpdate', async () => demoUser)
        return cookieToken(await server.request('/api/auth/demologin'))
    }

    const stubOrders = (oldOrders = []) => {
        const query = { sort: () => query, skip: mock.fn(() => query), select: async () => oldOrders }
        mock.method(Product, 'find', () => ({ lean: async () => [shirt] }))
        mock.method(User, 'findByIdAndUpdate', async () => null)
        mock.method(Order, 'find', () => query)
        return {
            query,
            save: mock.method(Order.prototype, 'save', async function () { return this }),
            deleteMany: mock.method(Order, 'deleteMany', async () => null)
        }
    }

    it('cannot open admin routes', async () => {
        const token = await demoToken()
        assert.equal((await server.request('/api/order/list', { token })).status, 403)
    })

    it('cannot start an online payment', async () => {
        const token = await demoToken()
        const { save } = stubOrders()
        const response = await server.request('/api/order/razorpay', { token, body: order })
        assert.equal(response.status, 403)
        assert.equal(save.mock.callCount(), 0)
    })

    it('stores the sample address and removes only its own old orders', async () => {
        const token = await demoToken()
        const { save, query, deleteMany } = stubOrders([{ _id: 'old' }])
        const response = await server.request('/api/order/placeorder', { token, body: order })
        assert.equal(response.status, 201)
        assert.deepEqual(save.mock.calls[0].this.address, demoAddress)
        assert.equal(query.skip.mock.calls[0].arguments[0], MAX_DEMO_ORDERS)
        assert.deepEqual(deleteMany.mock.calls[0].arguments[0], {
            userId: demoUser._id,
            _id: { $in: ['old'] }
        })
    })

    it('leaves a normal customer order unchanged', async () => {
        const { save, deleteMany } = stubOrders()
        const response = await server.request('/api/order/placeorder', { token: customerToken(), body: order })
        assert.equal(response.status, 201)
        assert.deepEqual(save.mock.calls[0].this.address, order.address)
        assert.equal(deleteMany.mock.callCount(), 0)
    })

    it('does not let anyone register the demo email', async () => {
        const response = await server.request('/api/auth/registration', {
            body: { name: 'x', email: DEMO_EMAIL, password: 'long-password' }
        })
        assert.equal(response.status, 400)
    })
})
