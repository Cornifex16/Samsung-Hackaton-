import { ALL_SKILLS } from '../data/catalog';
import { computeMatch } from './matching';
import type { CompanyProfile, TalentProfile } from '../types';

export function simulateSkill(company: CompanyProfile, talent: TalentProfile, skillId: string): { current: number; simulated: number; delta: number } | null {
  if (!ALL_SKILLS.some((skill) => skill.id === skillId)) return null;
  const current = computeMatch(company, talent).score;
  const copy: TalentProfile = { ...talent, skills: [...talent.skills] };
  if (!copy.skills.includes(skillId)) copy.skills.push(skillId);
  const simulated = computeMatch(company, copy).score;
  return { current, simulated, delta: simulated - current };
}
