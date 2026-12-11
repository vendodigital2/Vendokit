export function formatFcfa(value:number):string {
  if (!Number.isSafeInteger(value) || value < 0) throw new RangeError('Le montant doit être un entier positif.');
  return new Intl.NumberFormat('fr-FR',{maximumFractionDigits:0}).format(value)+' FCFA';
}