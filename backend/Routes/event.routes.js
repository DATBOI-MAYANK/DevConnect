
import { Router } from 'express';
import { getEvents } from '../controllers/events.controllers.js';

const router = Router();


router.route("/").get(getEvents)


export default router;