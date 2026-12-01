import type { Response } from 'express'

export function sendSuccess<T>(response: Response, data: T, status = 200, meta?: unknown): Response {
const requestId = response.getHeader('X-Request-Id')
return response.status(status).json({ success: true, data, ...(meta ? { meta } : {}), request_id: requestId })
}
