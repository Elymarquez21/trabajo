import emailjs from '@emailjs/nodejs';
import { config } from '../config.js';
import { AppError } from '../errors.js';

// El envio ocurre SOLO en el backend: la app nunca ve el codigo de verificacion.
// En la plantilla de EmailJS use {{to_email}} como destinatario, y {{codigo}} / {{enlace}} en el cuerpo.
export async function enviarVerificacion({ correo, nombre, codigo, enlace }) {
  const { serviceId, templateId, publicKey, privateKey } = config.emailjs;
  try {
    await emailjs.send(serviceId, templateId,
      { to_email: correo, to_name: nombre, codigo, enlace },
      { publicKey, privateKey });
  } catch (error) {
    // El detalle queda en el servidor; quien llama decide qué responder
    throw new AppError(502, `No se pudo enviar el correo: ${error?.text || error?.message || 'error desconocido'}`);
  }
}
