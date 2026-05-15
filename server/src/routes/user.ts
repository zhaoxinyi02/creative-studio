import { Router } from 'express'
import { getProfile, updateProfile, getUsage, changePassword } from '../controllers/userController'

const router = Router()

router.get('/profile', getProfile)
router.put('/profile', updateProfile)
router.get('/usage', getUsage)
router.put('/password', changePassword)

export default router