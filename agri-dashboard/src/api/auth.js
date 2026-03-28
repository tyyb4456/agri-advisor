// src/api/auth.js

import client from './client'

export async function login(email, password) {
  // FastAPI OAuth2 expects form data, not JSON
  const formData = new URLSearchParams()
  formData.append('username', email)
  formData.append('password', password)

  const response = await client.post('/auth/login', formData, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  })

  return response.data // { access_token, token_type, user }
}

export async function getMe() {
  const response = await client.get('/auth/me')
  return response.data
}