import { once } from 'node:events'
import { mock } from 'node:test'
import jwt from 'jsonwebtoken'

process.env.JWT_SECRET = 'test-secret'
process.env.ADMIN_EMAIL = 'admin@example.com'
process.env.ADMIN_PASSWORD = 'admin-password'
process.env.RAZORPAY_KEY_ID = 'test-key'
process.env.RAZORPAY_KEY_SECRET = 'test-key-secret'

export const { default: app } = await import('../app.js')

export const startServer = async () => {
    mock.method(console, 'log', () => {})
    mock.method(console, 'error', () => {})
    const server = app.listen(0)
    await once(server, 'listening')
    const baseUrl = `http://127.0.0.1:${server.address().port}`

    const request = (path, { method = 'POST', body, token } = {}) =>
        fetch(baseUrl + path, {
            method,
            headers: {
                'Content-Type': 'application/json',
                ...(token && { Cookie: `token=${token}` })
            },
            body: method === 'GET' ? undefined : JSON.stringify(body ?? {})
        })

    return { request, close: () => server.close() }
}

export const customerToken = (userId = '64b000000000000000000001') =>
    jwt.sign({ userId }, process.env.JWT_SECRET)

export const cookieToken = (response) =>
    response.headers.get('set-cookie')?.match(/token=([^;]+)/)?.[1]
