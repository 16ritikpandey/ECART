import { after, before, describe, it, mock } from 'node:test'
import assert from 'node:assert/strict'
import jwt from 'jsonwebtoken'
import { cookieToken, customerToken, startServer } from './helpers.js'
import Order from '../model/orderModel.js'
import Product from '../model/productModel.js'

const adminRoutes = [
    ['GET', '/api/user/getadmin'],
    ['POST', '/api/order/list'],
    ['POST', '/api/order/status'],
    ['POST', '/api/product/addproduct'],
    ['POST', '/api/product/remove/64b0000000000000000000a1']
]

const adminLogin = { email: 'admin@example.com', password: 'admin-password' }

describe('admin access', () => {
    let server

    before(async () => {
        server = await startServer()
        mock.method(Order, 'find', async () => [])
        mock.method(Order, 'findByIdAndUpdate', async () => null)
        mock.method(Product, 'findByIdAndDelete', async () => null)
    })
    after(() => {
        server.close()
        mock.restoreAll()
    })

    for (const [method, path] of adminRoutes) {
        it(`${path} rejects a request without a token`, async () => {
            const response = await server.request(path, { method })
            assert.equal(response.status, 401)
        })

        it(`${path} rejects a customer token`, async () => {
            const response = await server.request(path, { method, token: customerToken() })
            assert.equal(response.status, 403)
        })
    }

    it('rejects a token signed with another secret', async () => {
        const token = jwt.sign({ email: 'admin@example.com', role: 'admin' }, 'other-secret')
        const response = await server.request('/api/order/list', { token })
        assert.equal(response.status, 401)
    })

    it('lets a logged in admin through', async () => {
        const login = await server.request('/api/auth/adminlogin', { body: adminLogin })
        assert.equal(login.status, 200)
        const response = await server.request('/api/order/list', { token: cookieToken(login) })
        assert.equal(response.status, 200)
    })

    it('does not put the admin token in the response body', async () => {
        const login = await server.request('/api/auth/adminlogin', { body: adminLogin })
        assert.ok(!(await login.text()).includes(cookieToken(login)))
    })

    it('rejects a wrong admin password', async () => {
        const response = await server.request('/api/auth/adminlogin', {
            body: { ...adminLogin, password: 'wrong' }
        })
        assert.equal(response.status, 400)
    })

    it('rejects an empty login when the admin account is not configured', async () => {
        const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
        delete process.env.ADMIN_EMAIL
        delete process.env.ADMIN_PASSWORD
        const response = await server.request('/api/auth/adminlogin', { body: {} })
        Object.assign(process.env, { ADMIN_EMAIL, ADMIN_PASSWORD })
        assert.equal(response.status, 400)
    })

    it('does not accept an admin token on customer routes', async () => {
        const login = await server.request('/api/auth/adminlogin', { body: adminLogin })
        const response = await server.request('/api/order/userorder', { token: cookieToken(login) })
        assert.equal(response.status, 401)
    })
})
