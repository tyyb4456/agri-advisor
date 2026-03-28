// src/api/farmers.js

import client from './client'

export async function getFarmers() {
  const response = await client.get('/dashboard/farmers')
  return response.data
}

export async function getFarmerDetail(phoneNumber) {
  const response = await client.get(`/dashboard/farmers/${phoneNumber}`)
  return response.data
}

export async function createFarmer(payload) {
  const response = await client.post('/farmers/', payload)
  return response.data
}

export async function deleteFarmer(phoneNumber) {
  const response = await client.delete(`/farmers/${encodeURIComponent(phoneNumber)}`)
  return response.data
}