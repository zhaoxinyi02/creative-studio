import { Router } from 'express'
import { generate, getHistory, deleteContent, getById } from '../controllers/contentController'

const router = Router()

router.post('/generate', generate)
router.get('/history', getHistory)
router.get('/:id', getById)
router.delete('/:id', deleteContent)

export default router