import { config } from '../config.js';

// "AAAA-MM-DD" de hoy en la zona horaria del negocio
export const hoyISO = () => new Date().toLocaleDateString('sv-SE', { timeZone: config.tz });

// Edad calculada en el servidor a partir de la fecha de nacimiento
export function calcularEdad(fechaISO, hoy = hoyISO()) {
  const [a, m, d] = fechaISO.split('-').map(Number);
  const [ha, hm, hd] = hoy.split('-').map(Number);
  let edad = ha - a;
  if (hm < m || (hm === m && hd < d)) edad--;
  return edad;
}
