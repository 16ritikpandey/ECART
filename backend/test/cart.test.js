import { after, afterEach, before, describe, it, mock } from 'node:test'
import assert from 'node:assert/strict'
import { customerToken, startServer } from './helpers.js'
import User from '../model/userModel.js'

const itemId = '64b0000000000000000000a1'

describe('cart', () => {
    let server

    before(async () => {
        server = await startServer()
    })
    after(() => server.close())
    afterEach(() => {
        delete Object.prototype.role
        mock.restoreAll()
    })

    const stubCart = (cartData) => {
        mock.method(User, 'findById', async () => ({ cartData }))
        return mock.method(User, 'findByIdAndUpdate', async () => null)
    }
    const post = (path, body) => server.request(path, { body, token: customerToken() })

    it('adds an item', async () => {
        const update = stubCart({ [itemId]: { M: 1 } })
        assert.equal((await post('/api/cart/add', { itemId, size: 'M' })).status, 201)
        assert.deepEqual(update.mock.calls[0].arguments[1], { cartData: { [itemId]: { M: 2 } } })
    })

    it('updates a quantity', async () => {
        const update = stubCart({ [itemId]: { M: 1 } })
        assert.equal((await post('/api/cart/update', { itemId, size: 'M', quantity: 5 })).status, 201)
        assert.deepEqual(update.mock.calls[0].arguments[1], { cartData: { [itemId]: { M: 5 } } })
    })

    it('rejects a negative quantity', async () => {
        stubCart({ [itemId]: { M: 1 } })
        assert.equal((await post('/api/cart/update', { itemId, size: 'M', quantity: -1 })).status, 400)
    })

    it('does not let a customer become admin through __proto__', async () => {
        stubCart({})
        await post('/api/cart/update', { itemId: '__proto__', size: 'role', quantity: 'admin' })
        assert.equal({}.role, undefined)
        const response = await server.request('/api/user/getadmin', { method: 'GET', token: customerToken() })
        assert.equal(response.status, 403)
    })
})
