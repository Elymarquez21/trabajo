import { Router } from 'express';
import { reportePersonas } from '../controllers/reportes.controller.js';

const r = Router();
r.get('/personas', reportePersonas);
export default r;
