import { Router } from 'express'
import { getPlans, getCurrent, create, cancel } from '../controllers/subscriptionController'
import { authMiddleware } from '../middleware/auth'

const router = Router()

router.get('/plans', getPlans)
router.get('/current', authMiddleware, getCurrent)
router.post('/create', authMiddleware, create)
router.post('/cancel', authMiddleware, cancel)

export default router