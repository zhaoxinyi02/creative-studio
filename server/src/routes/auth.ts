import { Router } from 'express'
import { register, login, logout, me, refresh } from '../controllers/authController'

const router = Router()

router.post('/register', register)
router.post('/login', login)
router.post('/logout', logout)
router.get('/me', me)
router.post('/refresh', refresh)

export default router