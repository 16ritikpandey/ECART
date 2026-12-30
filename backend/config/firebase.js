import { initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

const app = initializeApp({
    projectId: process.env.FIREBASE_PROJECT_ID || 'ecart-e070e'
})

export const firebaseAuth = getAuth(app)

export const verifyGoogleToken = async (idToken) => {
    const claims = await firebaseAuth.verifyIdToken(idToken)
    if (!claims.email_verified || claims.firebase.sign_in_provider !== 'google.com') {
        throw new Error('Not a verified Google account')
    }
    return { email: claims.email, name: claims.name || claims.email.split('@')[0] }
}
