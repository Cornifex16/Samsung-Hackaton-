import { computeMatch } from './matching';
import { skillLabel } from '../data/catalog';
import type { CompanyProfile, TalentProfile } from '../types';

export type PreparationAction = {
  id: string;
  kind: 'practice' | 'evidence' | 'conversation';
  title: string;
  reason: string;
  deliverable: string;
  estimatedMinutes: number;
};

export function buildPreparation(company: CompanyProfile, talent: TalentProfile): PreparationAction[] {
  const match = computeMatch(company, talent);
  const actions: PreparationAction[] = [];
  const missingId = company.requiredSkills.find((id) => !talent.skills.includes(id));
  const missingLabel = missingId ? skillLabel(missingId) : company.customSkills.find((label) => !talent.customSkills.includes(label));
  if (missingLabel && match.missingSkills.some((label) => label.toLowerCase() === missingLabel.toLowerCase())) {
    actions.push({
      id: 'practice', kind: 'practice', title: `Practica ${missingLabel}`,
      reason: `${company.name} menciona esta habilidad en su necesidad. Una práctica pequeña puede ayudarte a conversar sobre ella.`,
      deliverable: `Prepara un ejemplo breve de cómo usarías ${missingLabel} para apoyar este puesto.`,
      estimatedMinutes: 30,
    });
  }
  if (talent.achievements.length === 0) {
    actions.push({
      id: 'evidence', kind: 'evidence', title: 'Piensa en una actividad que hayas realizado',
      reason: 'Un ejemplo cotidiano, informal o de aprendizaje puede ayudar a explicar tus intereses. Es voluntario.',
      deliverable: 'Anota qué hiciste, cómo lo hiciste y qué aprendiste.',
      estimatedMinutes: 10,
    });
  }
  actions.push({
    id: 'conversation', kind: 'conversation', title: 'Conversa con la PYME cuando quieras',
    reason: 'La preparación es opcional. Puedes preguntar por las tareas, el aprendizaje declarado y negociar condiciones directamente.',
    deliverable: 'Prepara una pregunta sobre el puesto o abre el contacto directo.',
    estimatedMinutes: 5,
  });
  return actions.slice(0, 3);
}
