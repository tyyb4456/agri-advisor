// src/api/fields.js

import client from './client'

export async function getFieldHealthMap() {
  const response = await client.get('/dashboard/field-health')
  return response.data
}