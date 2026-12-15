export type Activity = 'organizar' | 'atender' | 'vender' | 'registrar' | 'resolver';

export const ACTIVITIES: { id: Activity; question: string; skillIds: string[] }[] = [
  { id: 'organizar', question: '¿Has organizado pedidos, materiales o tareas?', skillIds: ['inventario', 'admin'] },
  { id: 'atender', question: '¿Has atendido consultas de otras personas?', skillIds: ['atencion'] },
  { id: 'vender', question: '¿Has vendido productos o servicios, incluso por tu cuenta?', skillIds: ['ventas'] },
  { id: 'registrar', question: '¿Has llevado registros en planillas o cuadernos?', skillIds: ['excel', 'admin'] },
  { id: 'resolver', question: '¿Has ayudado a resolver problemas con computadores o teléfonos?', skillIds: ['soporte'] },
];

export function suggestSkills(activities: Activity[]): string[] {
  return [...new Set(activities.flatMap((id) => ACTIVITIES.find((item) => item.id === id)?.skillIds ?? []))];
}
