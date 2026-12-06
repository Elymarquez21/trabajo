import { generarReporte } from '../services/reporte.facade.js';

export async function reportePersonas(req, res, next) {
  try {
    const { buffer, nombreArchivo } = await generarReporte({
      correoSolicitante: req.usuario.email,
      authorization: req.headers.authorization,
    });
    res.status(200).set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${nombreArchivo}"`,
      'Content-Length': buffer.length,
    }).send(buffer);
  } catch (error) {
    next(error);
  }
}
