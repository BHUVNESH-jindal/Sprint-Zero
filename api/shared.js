import { z } from 'zod'
import { tasks } from '../labs.js'
export const text = (max) => z.string().trim().min(1).max(max)
export const id = z.number().int().positive().max(2147483647)
export const task = z.enum(tasks.map((t) => t.id))
export const code = z.string().min(1).max(30000)
export const parse = (req, shape) => z.object(shape).parse(req.body)
export function check(condition, message, status = 400) {
  if (!condition) throw Object.assign(new Error(message), { status })
}
export function role(expected) {
  return (req, res, next) => {
    check(req.user?.role === expected, 'Access denied', 403)
    next()
  }
}
