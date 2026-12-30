import { afterEach, describe, it, mock } from 'node:test'
import assert from 'node:assert/strict'
import Product from '../model/productModel.js'
import { buildOrder, DELIVERY_FEE, InvalidOrderError } from '../config/orderTotal.js'

const shirt = { _id: '64b0000000000000000000a1', name: 'Shirt', price: 500, sizes: ['M', 'L'] }
const jeans = { _id: '64b0000000000000000000a2', name: 'Jeans', price: 1200, sizes: ['L'] }

const stubProducts = (...products) =>
    mock.method(Product, 'find', () => ({ lean: async () => products }))

describe('buildOrder', () => {
    afterEach(() => mock.restoreAll())

    it('adds price times quantity for every item plus the delivery fee', async () => {
        stubProducts(shirt, jeans)
        const { amount, items } = await buildOrder([
            { _id: shirt._id, size: 'M', quantity: 2 },
            { _id: jeans._id, size: 'L', quantity: 1 }
        ])
        assert.equal(amount, 500 * 2 + 1200 + DELIVERY_FEE)
        assert.equal(items.length, 2)
    })

    it('counts the same product in two sizes separately', async () => {
        stubProducts(shirt)
        const { amount } = await buildOrder([
            { _id: shirt._id, size: 'M', quantity: 1 },
            { _id: shirt._id, size: 'L', quantity: 3 }
        ])
        assert.equal(amount, 500 * 4 + DELIVERY_FEE)
    })

    it('ignores a price sent by the client', async () => {
        stubProducts(shirt)
        const { amount, items } = await buildOrder([
            { _id: shirt._id, size: 'M', quantity: 1, price: 1 }
        ])
        assert.equal(amount, 500 + DELIVERY_FEE)
        assert.equal(items[0].price, 500)
    })

    const invalidOrders = {
        'an empty cart': [],
        'items that are not a list': 'shirt',
        'a malformed product id': [{ _id: 'abc', size: 'M', quantity: 1 }],
        'a zero quantity': [{ _id: shirt._id, size: 'M', quantity: 0 }],
        'a negative quantity': [{ _id: shirt._id, size: 'M', quantity: -5 }],
        'a fractional quantity': [{ _id: shirt._id, size: 'M', quantity: 0.5 }],
        'a size that is not sold': [{ _id: shirt._id, size: 'XXL', quantity: 1 }],
        'a product that no longer exists': [{ _id: jeans._id, size: 'L', quantity: 1 }]
    }

    for (const [name, items] of Object.entries(invalidOrders)) {
        it(`rejects ${name}`, async () => {
            stubProducts(shirt)
            await assert.rejects(buildOrder(items), InvalidOrderError)
        })
    }
})
