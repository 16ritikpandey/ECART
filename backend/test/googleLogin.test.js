import { after, afterEach, before, describe, it, mock } from 'node:test'
import assert from 'node:assert/strict'
import jwt from 'jsonwebtoken'
import { cookieToken, startServer } from './helpers.js'
import { firebaseAuth } from '../config/firebase.js'
import User from '../model/userModel.js'

const victim = { _id: '64b000000000000000000001', name: 'Asha', email: 'asha@example.com', password: 'hash' }
const googleClaims = {
    email: victim.email,
    email_verified: true,
    name: 'Asha',
    firebase: { sign_in_provider: 'google.com' }
}

describe('google login', () => {
    let server

    before(async () => {
        server = await startServer()
    })
    after(() => server.close())
    afterEach(() => mock.restoreAll())

    const googleLogin = (body) => server.request('/api/auth/googlelogin', { body })

    it('rejects an email sent without a Google token', async () => {
        mock.method(User, 'findOne', async () => victim)
        const response = await googleLogin({ name: 'x', email: victim.email })
        assert.equal(response.status, 401)
        assert.equal(cookieToken(response), undefined)
    })

    it('rejects a token that Google did not sign', async () => {
        mock.method(User, 'findOne', async () => victim)
        const idToken = jwt.sign(googleClaims, 'attacker-secret')
        const response = await googleLogin({ idToken })
        assert.equal(response.status, 401)
        assert.equal(cookieToken(response), undefined)
    })

    it('rejects an unverified email', async () => {
        mock.method(firebaseAuth, 'verifyIdToken', async () => ({ ...googleClaims, email_verified: false }))
        assert.equal((await googleLogin({ idToken: 'token' })).status, 401)
    })

    it('rejects a Firebase account that did not use Google', async () => {
        mock.method(firebaseAuth, 'verifyIdToken', async () => ({
            ...googleClaims,
            firebase: { sign_in_provider: 'password' }
        }))
        assert.equal((await googleLogin({ idToken: 'token' })).status, 401)
    })

    it('uses the email from the verified token, not the request body', async () => {
        mock.method(firebaseAuth, 'verifyIdToken', async () => googleClaims)
        const findOne = mock.method(User, 'findOne', async () => victim)
        const response = await googleLogin({ idToken: 'token', email: 'other@example.com' })
        assert.equal(response.status, 200)
        assert.deepEqual(findOne.mock.calls[0].arguments[0], { email: victim.email })
        assert.equal(jwt.decode(cookieToken(response)).userId, victim._id)
        assert.ok(!('password' in (await response.json())))
    })

    it('creates an account on the first login', async () => {
        mock.method(firebaseAuth, 'verifyIdToken', async () => googleClaims)
        mock.method(User, 'findOne', async () => null)
        const create = mock.method(User, 'create', async (data) => ({ _id: victim._id, ...data }))
        assert.equal((await googleLogin({ idToken: 'token' })).status, 200)
        assert.deepEqual(create.mock.calls[0].arguments[0], { name: 'Asha', email: victim.email })
    })
})
