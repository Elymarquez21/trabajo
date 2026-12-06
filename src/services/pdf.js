import PDFDocument from 'pdfkit';

const MARGEN = 50;
const fechaLegible = (iso) => iso.split('-').reverse().join('/'); // AAAA-MM-DD -> DD/MM/AAAA

// Dibuja el PDF en memoria y devuelve un Buffer completo (nunca se envía un PDF a medias).
export function dibujarPdf({ personas, correoSolicitante, generadoEn }) {
  const doc = new PDFDocument({ size: 'A4', margin: MARGEN, bufferPages: true, info: { Title: 'Reporte de personas' } });
  const chunks = [];
  doc.on('data', (c) => chunks.push(c));
  const terminado = new Promise((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });

  const ancho = doc.page.width - MARGEN * 2;
  const linea = (texto, { x = MARGEN, font = 'Helvetica', size = 10, color = '#000' } = {}) =>
    doc.font(font).fontSize(size).fillColor(color).text(texto, x, doc.y, { width: ancho - (x - MARGEN) });

  linea('Reporte de personas', { font: 'Helvetica-Bold', size: 20 });
  doc.moveDown(0.5);
  linea(`Generado: ${generadoEn}`, { color: '#444' });
  linea(`Solicitado por: ${correoSolicitante}`, { color: '#444' });
  linea(`Total de personas: ${personas.length}`, { color: '#444' });
  doc.moveDown();

  if (!personas.length) {
    linea('No hay personas registradas.', { size: 12 });
  }

  personas.forEach((p, i) => {
    if (doc.y > doc.page.height - 130) doc.addPage(); // no empezar una ficha al pie de página
    linea(`${i + 1}. ${p.nombre} ${p.apellido}`, { font: 'Helvetica-Bold', size: 12 });
    linea(`Fecha de nacimiento: ${fechaLegible(p.fecha_nacimiento)}   Edad: ${p.edad} años   Ciudad: ${p.ciudad}`);
    doc.moveDown(0.3);

    linea('Teléfonos', { font: 'Helvetica-Bold' });
    if (!p.telefonos.length) linea('Sin registros', { x: MARGEN + 12, color: '#666' });
    p.telefonos.forEach((t) =>
      linea(`- ${t.numero}  |  ${t.tipo}  |  ${t.activo ? 'Activo' : 'Inactivo'}`, { x: MARGEN + 12 }));

    linea('Perfiles sociales', { font: 'Helvetica-Bold' });
    if (!p.perfiles.length) linea('Sin registros', { x: MARGEN + 12, color: '#666' });
    p.perfiles.forEach((s) => linea(`- ${s.red_social}: ${s.url_perfil}`, { x: MARGEN + 12 }));

    doc.moveDown(0.8);
    doc.moveTo(MARGEN, doc.y).lineTo(MARGEN + ancho, doc.y).strokeColor('#ddd').stroke();
    doc.moveDown(0.8);
  });

  // "Página X de Y": se escribe al final, cuando ya se conoce el total
  const { count } = doc.bufferedPageRange();
  for (let i = 0; i < count; i++) {
    doc.switchToPage(i);
    doc.page.margins.bottom = 0; // evita que el pie provoque una página nueva
    doc.font('Helvetica').fontSize(9).fillColor('#666')
      .text(`Página ${i + 1} de ${count}`, MARGEN, doc.page.height - 35, { width: ancho, align: 'center', lineBreak: false });
  }
  doc.end();
  return terminado;
}
