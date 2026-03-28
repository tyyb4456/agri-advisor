// farmer-portal/src/api/scan.js

import axios from 'axios'

const client = axios.create({ baseURL: '/api/v1' })

/**
 * Upload a crop image for AI disease analysis.
 * Returns { id, status, message }
 */
export async function scanCropImage({ farmerPhone, imageFile, queryText = '' }) {
  const formData = new FormData()
  formData.append('farmer_phone', farmerPhone)
  formData.append('image', imageFile)
  if (queryText) formData.append('query_text', queryText)

  const response = await client.post('/detections/scan', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return response.data
}

/**
 * Submit a text-only advisory (no photo).
 * Returns { id, status, message }
 */
export async function submitTextAdvisory({ farmerPhone, queryText }) {
  const response = await client.post('/advisory/', {
    farmer_phone: farmerPhone,
    query_text:   queryText,
    channel:      'web',
  })
  return response.data
}

/**
 * Poll for the result of any advisory (scan or text).
 * Uses the unified /advisory/status/{id} endpoint.
 * Returns { id, status, response_text, updated_at }
 */
export async function pollScanResult(advisoryId) {
  const response = await client.get(`/advisory/status/${advisoryId}`)
  return response.data
}

/**
 * Fetch a farmer's advisory history.
 * Returns paginated list of past advisories.
 */
export async function getFarmerAdvisoryHistory(farmerPhone, { limit = 20, offset = 0 } = {}) {
  const response = await client.get(`/advisory/farmer/${encodeURIComponent(farmerPhone)}`, {
    params: { limit, offset },
  })
  return response.data
}

/**
 * Fetch the full detail of one advisory including the AI response.
 */
export async function getAdvisoryDetail(farmerPhone, advisoryId) {
  const response = await client.get(
    `/advisory/farmer/${encodeURIComponent(farmerPhone)}/${advisoryId}`
  )
  return response.data
}