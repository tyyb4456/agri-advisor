// farmer-portal/src/api/register.js

import axios from 'axios'

const client = axios.create({ baseURL: '/api/v1' })

export async function registerFarmer(farmerData) {
  const response = await client.post('/farmers/', farmerData)
  return response.data
}

export async function registerField(fieldData) {
  const response = await client.post('/fields/', fieldData)
  return response.data
}

export async function checkFarmerExists(phoneNumber) {
  /**
   * Uses the new /farmers/check endpoint instead of GET /farmers/{phone}.
   *
   * Old version called GET /farmers/{phone} which:
   *   1. Returned full farmer data to an unauthenticated caller
   *   2. Could be used to enumerate whether any phone number is registered
   *
   * New version calls GET /farmers/check?phone=... which:
   *   1. Returns only { exists: true/false }
   *   2. Is rate-limited server-side
   *   3. Gives no farmer details to the portal
   */
  try {
    const response = await client.get('/farmers/check', {
      params: { phone: phoneNumber },
    })
    // Returns { exists: true } or { exists: false }
    return response.data.exists ? response.data : null
  } catch (err) {
    if (err.response?.status === 404) return null
    if (err.response?.status === 429) {
      throw new Error('Too many requests. Please wait a moment and try again.')
    }
    throw err
  }
}