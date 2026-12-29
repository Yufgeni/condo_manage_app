const UNIDADES = [
  '',
  'UN',
  'DOS',
  'TRES',
  'CUATRO',
  'CINCO',
  'SEIS',
  'SIETE',
  'OCHO',
  'NUEVE',
];

const DECENAS = [
  '',
  'DIEZ',
  'VEINTE',
  'TREINTA',
  'CUARENTA',
  'CINCUENTA',
  'SESENTA',
  'SETENTA',
  'OCHENTA',
  'NOVENTA',
];

const ESPECIALES = [
  'ONCE',
  'DOCE',
  'TRECE',
  'CATORCE',
  'QUINCE',
  'DIECISEIS',
  'DIECISIETE',
  'DIECIOCHO',
  'DIECINUEVE',
];

const VEINTES = [
  'VEINTIUNO',
  'VEINTIDOS',
  'VEINTITRES',
  'VEINTICUATRO',
  'VEINTICINCO',
  'VEINTISEIS',
  'VEINTISIETE',
  'VEINTIOCHO',
  'VEINTINUEVE',
];

const CENTENAS = [
  '',
  'CIENTO',
  'DOSCIENTOS',
  'TRESCIENTOS',
  'CUATROCIENTOS',
  'QUINIENTOS',
  'SEISCIENTOS',
  'SETECIENTOS',
  'OCHOCIENTOS',
  'NOVECIENTOS',
];

function convertGroup(n: number): string {
  if (n === 0) return '';
  if (n < 10) return UNIDADES[n];
  if (n === 10) return 'DIEZ';
  if (n < 20) return ESPECIALES[n - 11];
  if (n === 20) return 'VEINTE';
  if (n < 30) return VEINTES[n - 21];
  if (n < 100) {
    const d = Math.floor(n / 10);
    const u = n % 10;
    if (u === 0) return DECENAS[d];
    return `${DECENAS[d]} Y ${UNIDADES[u]}`;
  }
  if (n < 1000) {
    const c = Math.floor(n / 100);
    const rest = n % 100;
    if (c === 1 && rest === 0) return 'CIEN';
    if (rest === 0) return CENTENAS[c];
    return `${CENTENAS[c]} ${convertGroup(rest)}`;
  }
  if (n < 1000000) {
    const thousands = Math.floor(n / 1000);
    const rest = n % 1000;
    const thousandsStr = thousands === 1 ? 'MIL' : `${convertGroup(thousands)} MIL`;
    if (rest === 0) return thousandsStr;
    return `${thousandsStr} ${convertGroup(rest)}`;
  }
  return String(n);
}

export function numberToWordsSpanish(amount: number): string {
  const integerPart = Math.trunc(Math.abs(amount));
  const decimalPart = Math.round((Math.abs(amount) - integerPart) * 100);
  let result = convertGroup(integerPart);
  if (result === '') result = 'CERO';
  if (integerPart === 100) result = 'CIEN';
  const centsStr = String(decimalPart).padStart(2, '0');
  return `(${result} PESOS ${centsStr}/100 M.N.)`;
}
