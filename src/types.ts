export type View = 'home' | 'talent' | 'company';

export type Modality = 'Presencial' | 'Híbrido' | 'Remoto';
export type Journey = 'Full-time' | 'Part-time' | 'Por turnos';
export type Availability = 'Inmediata' | 'En 2 semanas' | 'En 1 mes';
export type CompanySize = 'Micro' | 'Pequeña' | 'Mediana';
export type ExperienceLevel =
  | 'Sin experiencia previa'
  | 'Proyectos o autoaprendizaje'
  | 'Práctica o hasta 1 año';

export type AchievementType =
  | 'Autoaprendizaje'
  | 'Proyecto personal'
  | 'Trabajo informal'
  | 'Emprendimiento'
  | 'Voluntariado'
  | 'Cuidados y apoyo familiar'
  | 'Certificación'
  | 'Práctica o pasantía'
  | 'Proyecto académico';

export interface Achievement {
  id: string;
  title: string;
  type: AchievementType;
  description: string;
}

export interface TalentProfile {
  id: string;
  name: string;
  headline: string;
  comuna: string;
  modality: Modality;
  journey: Journey;
  availability: Availability;
  expectedSalary: number;
  whatsapp: string;
  email: string;
  skills: string[];
  customSkills: string[];
  interests: string[];
  priorities: string[];
  achievements: Achievement[];
  isExample?: boolean;
}

export interface CompanyProfile {
  id: string;
  name: string;
  sector: string;
  size: CompanySize;
  comuna: string;
  contactName: string;
  whatsapp: string;
  email: string;
  roleTitle: string;
  area: string;
  needDescription: string;
  requiredSkills: string[];
  customSkills: string[];
  experience: ExperienceLevel;
  modality: Modality;
  journey: Journey;
  salary: number;
  vacancies: number;
  offers: string[];
  isExample?: boolean;
}

export type ConnectionInitiator = 'talento' | 'empresa';
export type ContactChannel = 'WhatsApp' | 'Correo';

export interface ContactDetails {
  whatsapp: string;
  email: string;
}

export interface ContactPayload {
  channel: ContactChannel;
  message: string;
}

export interface Connection {
  id: string;
  companyId: string;
  companyName: string;
  roleTitle: string;
  candidateId: string;
  candidateName: string;
  initiatedBy: ConnectionInitiator;
  lastContactBy: ConnectionInitiator;
  channel: ContactChannel;
  contactValue: string;
  message: string;
  score: number;
  createdAt: string;
}

export interface MatchBreakdown {
  skills: number;
  evidence: number;
  conditions: number;
  interests: number;
}

export type MatchTone = 'strong' | 'good' | 'partial' | 'low';

export interface RelatedSkill {
  have: string;
  need: string;
}

export interface PerspectiveNarrative {
  reasons: string[];
  gaps: string[];
  recommendation: string;
}

export interface MatchResult {
  score: number;
  label: string;
  tone: MatchTone;
  breakdown: MatchBreakdown;
  matchedSkills: string[];
  missingSkills: string[];
  relatedSkills: RelatedSkill[];
  inferredSkills: string[];
  evidenceHighlights: string[];
  topAchievement?: Achievement;
  narrative: {
    talent: PerspectiveNarrative;
    company: PerspectiveNarrative;
  };
}

export interface CompanyMatch {
  company: CompanyProfile;
  match: MatchResult;
}

export interface CandidateMatch {
  candidate: TalentProfile;
  match: MatchResult;
}
