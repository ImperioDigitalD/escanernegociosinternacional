/**
 * ESCÁNER INTERNACIONAL DE NEGOCIOS — Apps Script
 * Despliega como Web App: "Ejecutar como: Yo" + "Acceso: Cualquiera"
 *
 * TOKEN: configura en Project Settings → Script Properties
 *   Clave: TOKEN  |  Valor: (el mismo que SECRET_TOKEN en index.html)
 */

const SHEET_NAME  = 'Diagnósticos';
const MAX_RPM     = 10; // máximo de envíos por minuto

// ─────────────────────────────────────────────────────────────
// ENTRY POINT
// ─────────────────────────────────────────────────────────────
function doGet(e) {
  try {
    // 1. Verificar token
    const props         = PropertiesService.getScriptProperties();
    const expectedToken = props.getProperty('TOKEN');

    if (!expectedToken || e.parameter.token !== expectedToken) {
      return jsonResponse({ status: 'unauthorized' });
    }

    // 2. Rate limiting
    if (isRateLimited()) {
      return jsonResponse({ status: 'rate_limited' });
    }

    // 3. Parsear datos
    if (!e.parameter.data) {
      return jsonResponse({ status: 'error', msg: 'No data' });
    }
    const data = JSON.parse(e.parameter.data);

    // 4. Escribir en el sheet
    writeRow(data);

    return jsonResponse({ status: 'ok' });

  } catch (err) {
    return jsonResponse({ status: 'error', msg: err.message });
  }
}

// ─────────────────────────────────────────────────────────────
// RATE LIMITING (máx MAX_RPM por minuto, global)
// ─────────────────────────────────────────────────────────────
function isRateLimited() {
  const cache  = CacheService.getScriptCache();
  const bucket = 'rl_' + Math.floor(Date.now() / 60000);
  const count  = parseInt(cache.get(bucket) || '0', 10);
  if (count >= MAX_RPM) return true;
  cache.put(bucket, String(count + 1), 90); // TTL 90 seg
  return false;
}

// ─────────────────────────────────────────────────────────────
// ESCRIBIR FILA (23 columnas)
// ─────────────────────────────────────────────────────────────
function writeRow(data) {
  const ss    = SpreadsheetApp.getActiveSpreadsheet();
  let   sheet = ss.getSheetByName(SHEET_NAME);

  // Crear hoja con encabezados si no existe
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    createHeader(sheet);
  }

  // Si la hoja estaba vacía, crear encabezados igualmente
  if (sheet.getLastRow() === 0) {
    createHeader(sheet);
  }

  // Formato timestamp amigable
  const ts = data.timestamp
    ? new Date(data.timestamp).toLocaleString('es-MX', { timeZone: 'America/Mexico_City' })
    : new Date().toLocaleString('es-MX', { timeZone: 'America/Mexico_City' });

  const row = [
    ts,                    // 1. Fecha y hora
    data.nombre  || '',   // 2. Nombre
    data.email   || '',   // 3. Email
    data.etapa   || '',   // 4. Etapa del negocio
    data.q1 || '',        // 5. Q1
    data.q2 || '',        // 6. Q2
    data.q3 || '',        // 7. Q3
    data.q4 || '',        // 8. Q4
    data.q5 || '',        // 9. Q5
    data.q6 || '',        // 10. Q6
    data.q7 || '',        // 11. Q7
    data.q8 || '',        // 12. Q8
    data.q9 || '',        // 13. Q9
    data.scoreCobros     || '0', // 14. Score Cobros
    data.scoreEficiencia || '0', // 15. Score Eficiencia
    data.scoreProteccion || '0', // 16. Score Protección
    data.scoreMarca      || '0', // 17. Score Marca
    data.nivelCobros     || '',  // 18. Nivel Cobros
    data.nivelEficiencia || '',  // 19. Nivel Eficiencia
    data.nivelProteccion || '',  // 20. Nivel Protección
    data.nivelMarca      || '',  // 21. Nivel Marca
    data.resultado       || '',  // 22. Resultado general
    data.whatsappFinal   || ''   // 23. WhatsApp (llamada)
  ];

  sheet.appendRow(row);

  const lastRow = sheet.getLastRow();

  // Colorear celdas de nivel (columnas 18–21)
  colorLevelCell(sheet, lastRow, 18, data.nivelCobros);
  colorLevelCell(sheet, lastRow, 19, data.nivelEficiencia);
  colorLevelCell(sheet, lastRow, 20, data.nivelProteccion);
  colorLevelCell(sheet, lastRow, 21, data.nivelMarca);

  // Auto-ajustar columnas la primera vez (opcional, puede omitirse para velocidad)
  // sheet.autoResizeColumns(1, 22);
}

// ─────────────────────────────────────────────────────────────
// COLOREAR CELDA DE NIVEL
// ─────────────────────────────────────────────────────────────
function colorLevelCell(sheet, row, col, level) {
  const COLORS = {
    'Excelente': { bg: '#B7E1CD', fg: '#274e13' },
    'Alto':      { bg: '#9FC5E8', fg: '#1c4587' },
    'Medio':     { bg: '#FFE599', fg: '#7f6000' },
    'Bajo':      { bg: '#EA9999', fg: '#990000' }
  };
  // Match by prefix since labels include "— Estrategia" etc.
  function findColor(label) {
    const key = Object.keys(COLORS).find(k => label && label.startsWith(k));
    return key ? COLORS[key] : null;
  }
  const c = findColor(level);
  if (!c) return;
  const cell = sheet.getRange(row, col);
  cell.setBackground(c.bg);
  cell.setFontColor(c.fg);
  cell.setFontWeight('bold');
}

// ─────────────────────────────────────────────────────────────
// CREAR ENCABEZADO (primera ejecución)
// ─────────────────────────────────────────────────────────────
function createHeader(sheet) {
  const headers = [
    'Fecha y hora',         // 1
    'Nombre',               // 2
    'Email',                // 3
    'Etapa del negocio',    // 4
    'Q1 — ¿Qué vendes?',                      // 5
    'Q2 — ¿Dónde entregas?',                  // 6
    'Q3 — ¿A quién vendes?',                  // 7
    'Q4 — ¿Cómo cobras?',                     // 8
    'Q5 — ¿Quieres dólares?',                 // 9
    'Q6 — ¿Separa ingresos?',                 // 10
    'Q7 — ¿Eficiencia fiscal?',               // 11
    'Q8 — ¿Tiene contratos?',                 // 12
    'Q9 — ¿Marca protegida?',                 // 13
    'Score Cobros en dólares',                // 14
    'Score Eficiencia fiscal',                // 15
    'Score Protección patrimonial',           // 16
    'Score Marca y expansión',                // 17
    'Nivel Cobros en dólares',                // 18
    'Nivel Eficiencia fiscal',                // 19
    'Nivel Protección patrimonial',           // 20
    'Nivel Marca y expansión',                // 21
    'Resultado general',                      // 22
    'WhatsApp (llamada)'                      // 23
  ];

  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setValues([headers]);
  headerRange.setBackground('#8B6914');
  headerRange.setFontColor('#ffffff');
  headerRange.setFontWeight('bold');
  headerRange.setFontSize(10);
  sheet.setFrozenRows(1);

  // Anchos de columna
  sheet.setColumnWidth(1, 160);  // Fecha
  sheet.setColumnWidth(2, 140);  // Nombre
  sheet.setColumnWidth(3, 180);  // Email
  sheet.setColumnWidth(4, 160);  // Etapa
  for (let c = 5; c <= 13; c++) sheet.setColumnWidth(c, 220); // Q1-Q9
  for (let c = 14; c <= 17; c++) sheet.setColumnWidth(c, 80); // Scores
  for (let c = 18; c <= 21; c++) sheet.setColumnWidth(c, 110); // Niveles
  sheet.setColumnWidth(22, 320); // Resultado
  sheet.setColumnWidth(23, 160); // WhatsApp
}

// ─────────────────────────────────────────────────────────────
// HELPER — Respuesta JSON
// ─────────────────────────────────────────────────────────────
function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
