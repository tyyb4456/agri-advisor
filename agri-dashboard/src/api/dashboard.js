import client from './client'

export async function getStats() {
  const response = await client.get('/dashboard/stats')
  return response.data
}

export async function getRecentAdvisories() {
  const response = await client.get('/dashboard/advisories/recent?limit=10')
  return response.data
}