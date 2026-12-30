import { after, afterEach, before, describe, it, mock } from 'node:test'
import assert from 'node:assert/strict'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { cookieToken, startServer } from './helpers.js'
import User from '../model/userModel.js'

const password = 'correct-password'
const storedUser = {
    _id: '64b000000000000000000001',
    name: 'Asha',
    email: 'asha@example.com',
    password: await bcrypt.hash(password, 4),
    cartData: {}
}

describe('customer auth', () => {
    let server

    before(async () => {
        server = await startServer()
    })
    after(() => server.close())
    afterEach(() => mock.restoreAll())

    const assertNoPassword = async (response) => {
        const body = await response.json()
        assert.equal(body.email, storedUser.email)
        assert.ok(!('password' in body))
    }

    it('logs in with the right password and does not return the hash', async () => {
        mock.method(User, 'findOne', async () => storedUser)
        const response = await server.request('/api/auth/login', {
            body: { email: storedUser.email, password }
        })
        assert.equal(response.status, 201)
        assert.equal(jwt.decode(cookieToken(response)).userId, storedUser._id)
        await assertNoPassword(response)
    })

    it('rejects a wrong password', async () => {
        mock.method(User, 'findOne', async () => storedUser)
        const response = await server.request('/api/auth/login', {
            body: { email: storedUser.email, password: 'wrong-password' }
        })
        assert.equal(response.status, 400)
        assert.equal(cookieToken(response), undefined)
    })

    it('rejects a query object sent as the email', async () => {
        const findOne = mock.method(User, 'findOne', async () => storedUser)
        const response = await server.request('/api/auth/login', {
            body: { email: { $gt: '' }, password }
        })
        assert.equal(response.status, 400)
        assert.equal(findOne.mock.callCount(), 0)
    })

    it('rejects a password login for an account created with Google', async () => {
        mock.method(User, 'findOne', async () => ({ ...storedUser, password: undefined }))
        const response = await server.request('/api/auth/login', {
            body: { email: storedUser.email, password }
        })
        assert.equal(response.status, 400)
    })

    it('registers a user with a hashed password and does not return the hash', async () => {
        mock.method(User, 'findOne', async () => null)
        const create = mock.method(User, 'create', async (data) => ({ ...storedUser, ...data }))
        const response = await server.request('/api/auth/registration', {
            body: { name: 'Asha', email: storedUser.email, password }
        })
        assert.equal(response.status, 201)
        const saved = create.mock.calls[0].arguments[0]
        assert.ok(await bcrypt.compare(password, saved.password))
        await assertNoPassword(response)
    })
})
