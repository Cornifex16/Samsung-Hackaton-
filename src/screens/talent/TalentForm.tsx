import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { colors, fonts, layout, radii } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';
import { useApp } from '../../state/AppContext';
import { PageHeader } from '../../components/PageHeader';
import {
  ALL_SKILLS,
  AREAS,
  AVAILABILITIES,
  ACHIEVEMENT_TYPES,
  COMMUNES,
  DEFAULT_TALENT_SALARY,
  JOURNEYS,
  MODALITIES,
  PRIORITY_OPTIONS,
  SALARY_BOUNDS,
  SKILL_GROUPS,
  skillLabel,
} from '../../data/catalog';
import { SYNTHETIC_TALENTS, TALENT_EXAMPLES } from '../../data/synthetic';
import { formatCLP } from '../../lib/format';
import { ACTIVITIES, suggestSkills, type Activity } from '../../lib/discover';
import { isValidEmail, isValidWhatsapp } from '../../lib/contact';
import type { Achievement, AchievementType, Availability, Journey, Modality, TalentProfile } from '../../types';
import {
  AppText,
  Button,
  Card,
  Chip,
  Field,
  Input,
  Notice,
  OptionCard,
  Pill,
  SalaryInput,
  StepProgress,
  TextLink,
} from '../../components/ui';

const MAX_SKILLS = 10;
const MAX_INTERESTS = 2;
const MAX_PRIORITIES = 3;
const MAX_ACHIEVEMENTS = 4;

const STEP_META = [
  {
    label: 'Sobre ti',
    title: 'Cuéntanos quién eres',
    subtitle: 'Datos básicos, disponibilidad y tu contacto directo. No necesitas título ni práctica: no pedimos datos sensibles.',
  },
  {
    label: 'Habilidades e intereses',
    title: '¿Qué sabes hacer y qué buscas?',
    subtitle: 'Puedes sumar habilidades, intereses y prioridades cuando los descubras. También puedes continuar sin elegir ninguno.',
  },
  {
    label: 'Evidencia y potencial',
    title: 'Muéstranos tu potencial, no tu currículum',
    subtitle: 'No necesitas título ni práctica. Cuenta algo que hayas hecho: un proyecto propio, autoaprendizaje, un pololo, voluntariado o apoyo en casa. Puedes continuar sin logros si aún no tienes uno.',
  },
];

interface FormErrors {
  name?: string;
  comuna?: string;
  whatsapp?: string;
  email?: string;
  contact?: string;
  salary?: string;
  skills?: string;
  interests?: string;
  priorities?: string;
  achievements?: string;
}

interface TalentFormProps {
  initialProfile: TalentProfile | null;
  onSaved: (profile: TalentProfile) => void;
  onCancel?: () => void;
  onStepChange?: () => void;
}

function emptyAchievement(): Achievement {
  return {
    id: `logro-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: '',
    type: 'Autoaprendizaje',
    description: '',
  };
}

export function TalentForm({ initialProfile, onSaved, onCancel, onStepChange }: TalentFormProps) {
  const { isMobile, isDesktop, isTablet, gutter } = useResponsive();
  const { saveTalentProfile } = useApp();

  const [step, setStep] = useState(0);
  const [name, setName] = useState(initialProfile?.name ?? '');
  const [headline, setHeadline] = useState(initialProfile?.headline ?? '');
  const [comuna, setComuna] = useState(initialProfile?.comuna ?? '');
  const [modality, setModality] = useState<Modality>(initialProfile?.modality ?? 'Híbrido');
  const [journey, setJourney] = useState<Journey>(initialProfile?.journey ?? 'Full-time');
  const [availability, setAvailability] = useState<Availability>(initialProfile?.availability ?? 'Inmediata');
  const [whatsapp, setWhatsapp] = useState(initialProfile?.whatsapp ?? '');
  const [email, setEmail] = useState(initialProfile?.email ?? '');
  const [expectedSalary, setExpectedSalary] = useState(initialProfile?.expectedSalary ?? DEFAULT_TALENT_SALARY);
  const [selectedSkills, setSelectedSkills] = useState<string[]>(
    initialProfile ? [...initialProfile.skills, ...initialProfile.customSkills.map((label) => `custom:${label}`)] : [],
  );
  const [customSkillInput, setCustomSkillInput] = useState('');
  const [activities, setActivities] = useState<Activity[]>([]);
  const [interests, setInterests] = useState<string[]>(initialProfile?.interests ?? []);
  const [priorities, setPriorities] = useState<string[]>(initialProfile?.priorities ?? []);
  const [achievements, setAchievements] = useState<Achievement[]>(
    initialProfile && initialProfile.achievements.length > 0
      ? initialProfile.achievements.map((achievement) => ({ ...achievement }))
      : [emptyAchievement()],
  );
  const [errors, setErrors] = useState<FormErrors>({});

  const selectedCustom = selectedSkills.filter((id) => id.startsWith('custom:'));
  const selectedCatalogCount = selectedSkills.length - selectedCustom.length;
  const suggestedSkills = suggestSkills(activities).filter((id) => !selectedSkills.includes(id));

  const clearError = (key: keyof FormErrors) => {
    setErrors((previous) => (previous[key] ? { ...previous, [key]: undefined } : previous));
  };

  const goToStep = (nextStep: number) => {
    setErrors({});
    setStep(nextStep);
    onStepChange?.();
  };

  const toggleSkill = (id: string) => {
    if (selectedSkills.includes(id)) {
      setSelectedSkills(selectedSkills.filter((item) => item !== id));
      clearError('skills');
      return;
    }
    if (selectedSkills.length >= MAX_SKILLS) {
      setErrors((previous) => ({ ...previous, skills: `Puedes elegir hasta ${MAX_SKILLS} habilidades. Quita una para sumar otra.` }));
      return;
    }
    setSelectedSkills([...selectedSkills, id]);
    clearError('skills');
  };

  const addCustomSkill = () => {
    const label = customSkillInput.trim().replace(/\s+/g, ' ');
    if (!label) return;
    const lower = label.toLowerCase();
    const catalogMatch = ALL_SKILLS.find((skill) => skill.label.toLowerCase() === lower || skill.id === lower);
    if (catalogMatch) {
      if (!selectedSkills.includes(catalogMatch.id)) toggleSkill(catalogMatch.id);
      setCustomSkillInput('');
      return;
    }
    const key = `custom:${label}`;
    if (selectedSkills.some((id) => id.startsWith('custom:') && id.slice(7).toLowerCase() === lower)) {
      setCustomSkillInput('');
      return;
    }
    toggleSkill(key);
    setCustomSkillInput('');
  };

  const toggleInterest = (area: string) => {
    if (interests.includes(area)) {
      setInterests(interests.filter((item) => item !== area));
      clearError('interests');
      return;
    }
    if (interests.length >= MAX_INTERESTS) return;
    setInterests([...interests, area]);
    clearError('interests');
  };

  const togglePriority = (priority: string) => {
    if (priorities.includes(priority)) {
      setPriorities(priorities.filter((item) => item !== priority));
      clearError('priorities');
      return;
    }
    if (priorities.length >= MAX_PRIORITIES) return;
    setPriorities([...priorities, priority]);
    clearError('priorities');
  };

  const updateAchievement = (index: number, patch: Partial<Achievement>) => {
    setAchievements((previous) => previous.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)));
    clearError('achievements');
  };

  const addAchievement = () => {
    if (achievements.length >= MAX_ACHIEVEMENTS) return;
    setAchievements((previous) => [...previous, emptyAchievement()]);
    clearError('achievements');
  };

  const removeAchievement = (index: number) => {
    setAchievements((previous) => previous.filter((_, itemIndex) => itemIndex !== index));
    clearError('achievements');
  };

  const validateStep = (stepIndex: number): boolean => {
    const nextErrors: FormErrors = {};
    if (stepIndex === 0) {
      if (name.trim().length < 2) nextErrors.name = 'Escribe tu nombre o un seudónimo (mínimo 2 caracteres).';
      if (!comuna) nextErrors.comuna = 'Elige tu comuna para calcular la cercanía.';
      if (whatsapp.trim() && !isValidWhatsapp(whatsapp)) {
        nextErrors.whatsapp = 'Ingresa un WhatsApp válido con código de país (entre 8 y 15 dígitos, ej: +56 9 1234 5678).';
      }
      if (email.trim() && !isValidEmail(email)) {
        nextErrors.email = 'Ingresa un correo válido, ej: nombre@correo.cl.';
      }
      if (!whatsapp.trim() && !email.trim()) {
        nextErrors.contact = 'Agrega al menos un medio de contacto directo: WhatsApp o correo.';
      }
      if (!expectedSalary || expectedSalary < SALARY_BOUNDS.min || expectedSalary > SALARY_BOUNDS.max) {
        nextErrors.salary = `Ingresa una renta objetivo entre ${formatCLP(SALARY_BOUNDS.min)} y ${formatCLP(SALARY_BOUNDS.max)}. Puedes cambiar el monto cuando quieras.`;
      }
    }
    if (stepIndex === 2) {
      const hasPartial = achievements.some(
        (achievement) =>
          (achievement.title.trim().length > 0 || achievement.description.trim().length > 0) &&
          !(achievement.title.trim().length >= 3 && achievement.description.trim().length >= 20),
      );
      if (hasPartial) {
        nextErrors.achievements = 'Hay un logro incompleto: completa título y descripción (mínimo 20 caracteres) o elimínalo.';
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const finish = () => {
    const validAchievements = achievements
      .filter((achievement) => achievement.title.trim().length >= 3 && achievement.description.trim().length >= 20)
      .map((achievement) => ({
        ...achievement,
        title: achievement.title.trim(),
        description: achievement.description.trim(),
      }));
    const catalogSkills = selectedSkills.filter((id) => !id.startsWith('custom:'));
    const customSkills = selectedSkills.filter((id) => id.startsWith('custom:')).map((id) => id.slice(7).trim());
    const fallbackHeadline = catalogSkills.length > 0
      ? `Talento junior · ${catalogSkills.slice(0, 2).map((id) => skillLabel(id)).join(' y ')}`
      : 'Buscando mi primera oportunidad';

    const profile: TalentProfile = {
      id: initialProfile?.id ?? 'talento-local',
      name: name.trim(),
      headline: headline.trim() || fallbackHeadline,
      comuna,
      modality,
      journey,
      availability,
      expectedSalary,
      whatsapp: whatsapp.trim(),
      email: email.trim(),
      skills: catalogSkills,
      customSkills,
      interests: [...interests],
      priorities: [...priorities],
      achievements: validAchievements,
      isExample: false,
    };
    saveTalentProfile(profile);
    onSaved(profile);
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    if (step < 2) {
      goToStep(step + 1);
    } else {
      finish();
    }
  };

  const loadExample = (talentId: string) => {
    const base = SYNTHETIC_TALENTS.find((talent) => talent.id === talentId);
    if (!base) return;
    const example: TalentProfile = {
      ...base,
      skills: [...base.skills],
      customSkills: [...base.customSkills],
      interests: [...base.interests],
      priorities: [...base.priorities],
      achievements: base.achievements.map((achievement) => ({ ...achievement })),
      isExample: true,
    };
    saveTalentProfile(example);
    onSaved(example);
  };

  const meta = STEP_META[step];
  const completedAchievements = achievements.filter((achievement) => achievement.title.trim().length >= 3 && achievement.description.trim().length >= 20).length;
  const contactMethod = whatsapp.trim() && email.trim() ? 'WhatsApp + correo' : whatsapp.trim() ? 'WhatsApp' : email.trim() ? 'Correo' : 'Pendiente';

  return (
    <View style={{ width: '100%', maxWidth: layout.maxWidth, alignSelf: 'center', paddingHorizontal: gutter }}>
      <PageHeader
        accent="talent"
        eyebrow={initialProfile ? 'SOY TALENTO · EDITAR PERFIL' : 'SOY TALENTO'}
        icon="user"
        title={
          initialProfile
            ? 'Ajusta tu perfil y recalcula tus matches.'
            : 'Tu primer empleo empieza por contar bien lo que sabes.'
        }
        subtitle={
          initialProfile
            ? 'Cambia lo que necesites. Al guardar, el motor vuelve a cruzar tu perfil con las PYMES y actualiza tus matches.'
            : 'Completa tu perfil en 3 pasos. Con esos datos buscamos PYMES compatibles y te explicamos por qué. Cuando quieras, hablas directo por WhatsApp o correo.'
        }
        right={<Pill label="Perfil local · sin registro" tone="outline" icon="shield" size="md" />}
      />

      {onCancel ? (
        <View style={{ marginTop: 12 }}>
          <TextLink label="Volver a mis matches sin cambios" icon="arrow-left" iconPosition="left" onPress={onCancel} />
        </View>
      ) : null}

      {/* Demo strip */}
      <View style={styles.demoStrip}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 9, flex: 1, minWidth: 220 }}>
          <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: colors.lime, alignItems: 'center', justifyContent: 'center' }}>
            <Feather name="zap" size={14} color={colors.ink} />
          </View>
          <View style={{ flex: 1, gap: 1 }}>
            <AppText variant="smallStrong" style={{ fontSize: 13.5 }}>
              ¿Sin tiempo para llenar todo?
            </AppText>
            <AppText style={{ fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: colors.muted }}>
              Carga un perfil de ejemplo y mira el match al instante. Luego puedes editarlo.
            </AppText>
          </View>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {TALENT_EXAMPLES.map((example) => (
            <Button
              key={example.key}
              label={example.label}
              icon="play"
              iconPosition="left"
              variant="soft"
              size="sm"
              onPress={() => loadExample(example.talentId)}
            />
          ))}
        </View>
      </View>

      <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: isMobile ? 16 : 22, marginTop: 18, alignItems: 'flex-start' }}>
        {/* Main form card */}
        <Card elevated style={{ flex: 1, width: '100%', padding: isMobile ? 18 : isTablet ? 26 : 30 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 8 }}>
            <AppText variant="tiny" style={{ color: colors.green }}>
              PASO {step + 1} DE 3 · {meta.label.toUpperCase()}
            </AppText>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              {STEP_META.map((item, index) => (
                <View
                  key={item.label}
                  style={{
                    width: index === step ? 18 : 6,
                    height: 6,
                    borderRadius: 6,
                    backgroundColor: index === step ? colors.green : index < step ? colors.lime : colors.bgDeep,
                  }}
                />
              ))}
            </View>
          </View>
          <StepProgress current={step} total={3} accent="green" />

          <View style={{ marginTop: 20, gap: 7 }}>
            <AppText style={{ fontFamily: fonts.display, fontSize: isMobile ? 27 : 32, lineHeight: isMobile ? 31 : 37, letterSpacing: -0.6, color: colors.ink }}>
              {meta.title}
            </AppText>
            <AppText variant="body" color={colors.muted} style={{ fontSize: 14.5, lineHeight: 23 }}>
              {meta.subtitle}
            </AppText>
          </View>

          <View style={{ marginTop: 22, gap: 20 }}>
            {step === 0 ? (
              <>
                <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: 16 }}>
                  <Field label="¿Cómo te llamas?" hint="nombre o seudónimo" required error={errors.name} style={{ flex: 1 }}>
                    <Input
                      value={name}
                      onChangeText={(text) => {
                        setName(text);
                        clearError('name');
                      }}
                      placeholder="Ej: Camila Rojas"
                      autoCapitalize="words"
                      maxLength={50}
                      invalid={Boolean(errors.name)}
                      accessibilityLabel="Nombre o seudónimo"
                    />
                  </Field>
                  <Field label="Titular corto" hint="opcional · sin título ni experiencia formal" style={{ flex: 1.2 }}>
                    <Input
                      value={headline}
                      onChangeText={setHeadline}
                      placeholder="Ej: Aprendiz de datos · Python y Power BI"
                      maxLength={80}
                      accessibilityLabel="Titular corto"
                    />
                  </Field>
                </View>

                <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: 16 }}>
                  <Field label="WhatsApp" hint="opcional · con código de país" error={errors.whatsapp} style={{ flex: 1 }}>
                    <Input
                      value={whatsapp}
                      onChangeText={(text) => {
                        setWhatsapp(text);
                        clearError('whatsapp');
                        clearError('contact');
                      }}
                      placeholder="Ej: +56 9 1234 5678"
                      keyboardType="phone-pad"
                      maxLength={24}
                      invalid={Boolean(errors.whatsapp || errors.contact)}
                      accessibilityLabel="WhatsApp de contacto"
                    />
                  </Field>
                  <Field label="Correo" hint="opcional · si no tienes WhatsApp" error={errors.email} style={{ flex: 1 }}>
                    <Input
                      value={email}
                      onChangeText={(text) => {
                        setEmail(text);
                        clearError('email');
                        clearError('contact');
                      }}
                      placeholder="Ej: nombre@correo.cl"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      maxLength={80}
                      invalid={Boolean(errors.email || errors.contact)}
                      accessibilityLabel="Correo de contacto"
                    />
                  </Field>
                </View>
                {errors.contact ? (
                  <Notice tone="danger" title="Agrega un medio de contacto">
                    {errors.contact}
                  </Notice>
                ) : null}
                <AppText style={{ fontFamily: fonts.body, fontSize: 11.5, lineHeight: 17, color: colors.muted }}>
                  Es para que una PYME pueda escribirte directo por WhatsApp o correo cuando tú decidas conversar. En esta demo son datos de ejemplo; no uses datos reales.
                </AppText>

                <Field label="¿Dónde vives?" required error={errors.comuna}>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {COMMUNES.map((commune) => (
                      <Chip
                        key={commune.name}
                        label={commune.name}
                        compact
                        accent="lime"
                        selected={comuna === commune.name}
                        onPress={() => {
                          setComuna(commune.name);
                          clearError('comuna');
                        }}
                      />
                    ))}
                  </View>
                </Field>

                <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: 18 }}>
                  <Field label="Modalidad preferida" hint="así trabajas mejor" style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                      {MODALITIES.map((item) => (
                        <Chip key={item} label={item} accent="lime" selected={modality === item} onPress={() => setModality(item)} />
                      ))}
                    </View>
                  </Field>
                  <Field label="Jornada que buscas" style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                      {JOURNEYS.map((item) => (
                        <Chip key={item} label={item} accent="lime" selected={journey === item} onPress={() => setJourney(item)} />
                      ))}
                    </View>
                  </Field>
                </View>

                <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: 18 }}>
                  <Field label="Disponibilidad" hint="para empezar a trabajar" style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                      {AVAILABILITIES.map((item) => (
                        <Chip key={item} label={item} accent="lime" selected={availability === item} onPress={() => setAvailability(item)} />
                      ))}
                    </View>
                  </Field>
                  <Field
                    label="Renta objetivo"
                    hint="monto líquido mensual · flexible"
                    error={errors.salary}
                    style={{ flex: 1 }}
                  >
                    <SalaryInput
                      value={expectedSalary}
                      onChange={(value) => {
                        setExpectedSalary(value);
                        clearError('salary');
                      }}
                      accent="green"
                      min={SALARY_BOUNDS.min}
                      max={SALARY_BOUNDS.max}
                      step={SALARY_BOUNDS.step}
                      invalid={Boolean(errors.salary)}
                      accessibilityLabel="Renta objetivo mensual en pesos chilenos"
                    />
                    <AppText style={{ fontFamily: fonts.body, fontSize: 11.5, lineHeight: 17, color: colors.muted }}>
                      Escribe cualquier monto o ajústalo con − / +. No es un compromiso: lo usamos para comparar tu expectativa con la renta que ofrece cada PYME.
                    </AppText>
                  </Field>
                </View>
              </>
            ) : null}

            {step === 1 ? (
              <>
                <Field
                  label="Tus habilidades"
                  hint={`opcional · hasta ${MAX_SKILLS} · seleccionadas: ${selectedSkills.length}/${MAX_SKILLS}`}
                  error={errors.skills}
                >
                  <View style={{ gap: 14 }}>
                    {SKILL_GROUPS.map((group) => (
                      <View key={group.id} style={{ gap: 8 }}>
                        <AppText variant="tiny" style={{ color: colors.muted }}>
                          {group.label.toUpperCase()}
                        </AppText>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                          {group.skills.map((skill) => (
                            <Chip
                              key={skill.id}
                              label={skill.label}
                              accent="lime"
                              selected={selectedSkills.includes(skill.id)}
                              onPress={() => toggleSkill(skill.id)}
                            />
                          ))}
                        </View>
                      </View>
                    ))}

                    {selectedCustom.length > 0 ? (
                      <View style={{ gap: 8 }}>
                        <AppText variant="tiny" style={{ color: colors.muted }}>
                          OTRAS HABILIDADES
                        </AppText>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                          {selectedCustom.map((id) => (
                            <Chip
                              key={id}
                              label={id.slice(7)}
                              accent="lime"
                              selected
                              onPress={() => toggleSkill(id)}
                            />
                          ))}
                        </View>
                      </View>
                    ) : null}

                    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                      <Input
                        value={customSkillInput}
                        onChangeText={setCustomSkillInput}
                        placeholder="¿Otra habilidad? Ej: Fotografía de producto"
                        style={{ flex: 1, minWidth: 0 }}
                        maxLength={32}
                        onSubmitEditing={addCustomSkill}
                        returnKeyType="done"
                        accessibilityLabel="Agregar otra habilidad"
                      />
                      <Button
                        label="Agregar"
                        icon="plus"
                        iconPosition="left"
                        variant="outline"
                        size="md"
                        onPress={addCustomSkill}
                        disabled={!customSkillInput.trim()}
                      />
                    </View>
                    <AppText style={{ fontFamily: fonts.body, fontSize: 11.5, lineHeight: 17, color: colors.muted }}>
                      Habilidades del catálogo: {selectedCatalogCount}. No necesitas título: marca lo que sabes hacer, aunque lo hayas aprendido por tu cuenta. Las personalizadas también se cruzan con la descripción de la PYME.
                    </AppText>
                  </View>
                </Field>

                <Card tone="lime" style={{ padding: 16, gap: 10 }}>
                  <AppText variant="h4">Descubre habilidades cotidianas</AppText>
                  <AppText variant="small" color={colors.inkSoft}>Estas preguntas son opcionales. Solo añadiremos una habilidad si tú la confirmas.</AppText>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {ACTIVITIES.map((activity) => (
                      <Chip key={activity.id} label={activity.question} accent="lime" selected={activities.includes(activity.id)} onPress={() => setActivities((current) => current.includes(activity.id) ? current.filter((id) => id !== activity.id) : [...current, activity.id])} />
                    ))}
                  </View>
                  {suggestedSkills.length > 0 ? <AppText variant="tiny">SUGERENCIAS PARA CONFIRMAR</AppText> : null}
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {suggestedSkills.map((id) => (
                      <Button key={id} label={`Agregar ${skillLabel(id)}`} variant="outline" size="sm" onPress={() => toggleSkill(id)} disabled={selectedSkills.length >= MAX_SKILLS} />
                    ))}
                  </View>
                </Card>

                <Field
                  label="Áreas que te interesan"
                  hint={`elige hasta ${MAX_INTERESTS} · seleccionadas: ${interests.length}/${MAX_INTERESTS}`}
                  error={errors.interests}
                >
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {AREAS.map((area) => {
                      const isSelected = interests.includes(area);
                      return (
                        <Chip
                          key={area}
                          label={area}
                          accent="lime"
                          selected={isSelected}
                          disabled={!isSelected && interests.length >= MAX_INTERESTS}
                          onPress={() => toggleInterest(area)}
                        />
                      );
                    })}
                  </View>
                </Field>

                <Field
                  label="Lo que valoras en una pega"
                  hint={`elige hasta ${MAX_PRIORITIES} · seleccionadas: ${priorities.length}/${MAX_PRIORITIES}`}
                  error={errors.priorities}
                >
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {PRIORITY_OPTIONS.map((option) => {
                      const isSelected = priorities.includes(option.id);
                      return (
                        <OptionCard
                          key={option.id}
                          label={option.id}
                          description={option.description}
                          accent="lime"
                          selected={isSelected}
                          disabled={!isSelected && priorities.length >= MAX_PRIORITIES}
                          onPress={() => togglePriority(option.id)}
                        />
                      );
                    })}
                  </View>
                </Field>
              </>
            ) : null}

            {step === 2 ? (
              <>
                <Notice tone="lime" title="Sin título ni práctica también cuentan" icon="award">
                  <AppText variant="small" style={{ color: '#3D560B' }}>
                    Un proyecto propio, lo que aprendiste por tu cuenta, un trabajo informal, un voluntariado o los cuidados en casa son evidencia válida. Cuenta qué hiciste y, si puedes, agrega un número o resultado concreto. Este paso es opcional: si aún no tienes un logro, puedes continuar.
                  </AppText>
                </Notice>

                <View style={{ gap: 12 }}>
                  {achievements.map((achievement, index) => (
                    <View key={achievement.id} style={styles.achievementCard}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                          <View style={styles.logroNumber}>
                            <AppText style={{ fontFamily: fonts.bold, fontSize: 12, color: colors.green }}>{index + 1}</AppText>
                          </View>
                          <AppText variant="bodyStrong" style={{ fontSize: 14 }}>
                            Logro {index + 1}
                          </AppText>
                        </View>
                        <Pressable
                          onPress={() => removeAchievement(index)}
                          accessibilityRole="button"
                          accessibilityLabel={`Eliminar logro ${index + 1}`}
                          style={({ pressed }) => [styles.removeButton, pressed && { opacity: 0.6 }]}
                        >
                          <Feather name="trash-2" size={14} color={colors.muted} />
                          <AppText style={{ fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16, color: colors.muted }}>Quitar</AppText>
                        </Pressable>
                      </View>

                      <Field label="Título del logro" required>
                        <Input
                          value={achievement.title}
                          onChangeText={(text) => updateAchievement(index, { title: text })}
                          placeholder="Ej: Dashboard de ventas para minimarket"
                          maxLength={80}
                          accessibilityLabel={`Título del logro ${index + 1}`}
                        />
                      </Field>

                      <Field label="¿Cómo lo aprendiste o dónde lo hiciste?" hint="todas las opciones suman igual">
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
                          {ACHIEVEMENT_TYPES.map((type) => (
                            <Chip
                              key={type}
                              label={type}
                              compact
                              accent="lime"
                              selected={achievement.type === type}
                              onPress={() => updateAchievement(index, { type: type as AchievementType })}
                            />
                          ))}
                        </View>
                      </Field>

                      <Field
                        label="¿Qué hiciste y qué resultado lograste?"
                        hint={`${achievement.description.trim().length} caracteres · mínimo 20`}
                        required
                      >
                        <Input
                          value={achievement.description}
                          onChangeText={(text) => updateAchievement(index, { description: text })}
                          placeholder="Ej: Construí un tablero en Power BI con datos de 3 sucursales; reduje el reporte semanal de 4 horas a 20 minutos."
                          multiline
                          maxLength={520}
                          style={{ minHeight: 112 }}
                          accessibilityLabel={`Descripción del logro ${index + 1}`}
                        />
                      </Field>
                    </View>
                  ))}
                </View>

                {achievements.length === 0 ? (
                  <View style={{ backgroundColor: colors.surfaceAlt, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.lineStrong, borderRadius: radii.md, padding: 16, alignItems: 'center', gap: 8 }}>
                    <Feather name="award" size={20} color={colors.muted} />
                    <AppText style={{ fontFamily: fonts.medium, fontSize: 13, lineHeight: 19, color: colors.inkSoft, textAlign: 'center' }}>
                      Sin logros por ahora. Puedes continuar y hablar directo con las PYMES: el match usará tus habilidades, condiciones e intereses.
                    </AppText>
                  </View>
                ) : null}

                {errors.achievements ? (
                  <Notice tone="danger" title="Revisa tus logros">
                    {errors.achievements}
                  </Notice>
                ) : null}

                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                  <Button
                    label={achievements.length >= MAX_ACHIEVEMENTS ? 'Máximo 4 logros' : achievements.length === 0 ? 'Agregar un logro' : 'Agregar otro logro'}
                    icon="plus"
                    iconPosition="left"
                    variant="outline"
                    size="md"
                    disabled={achievements.length >= MAX_ACHIEVEMENTS}
                    onPress={addAchievement}
                  />
                  <AppText style={{ fontFamily: fonts.body, fontSize: 12, lineHeight: 18, color: colors.muted }}>
                    {achievements.length === 0
                      ? 'Paso opcional: puedes seguir sin evidencia'
                      : `${completedAchievements} de ${achievements.length} listo${completedAchievements === 1 ? '' : 's'} para el match · opcional`}
                  </AppText>
                </View>
              </>
            ) : null}
          </View>

          <View style={styles.formFooter}>
            {step > 0 ? (
              <Button label="Atrás" icon="arrow-left" iconPosition="left" variant="outline" size="md" onPress={() => goToStep(step - 1)} />
            ) : (
              <View />
            )}
            <Button
              label={step < 2 ? 'Siguiente' : 'Ver mis matches'}
              icon={step < 2 ? 'arrow-right' : 'zap'}
              variant={step < 2 ? 'dark' : 'primary'}
              size="lg"
              onPress={handleNext}
              style={{ flexGrow: isMobile ? 1 : 0, minWidth: isMobile ? 0 : 180 }}
            />
          </View>
        </Card>

        {/* Sidebar */}
        <View style={{ width: isDesktop ? 320 : '100%', gap: 14 }}>
          <Card style={{ padding: 20, gap: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <AppText variant="tiny">TU PERFIL EN CONSTRUCCIÓN</AppText>
              <Feather name="activity" size={15} color={colors.green} />
            </View>
            <View style={{ gap: 11 }}>
              <SummaryRow label="Datos y comuna" value={name.trim().length >= 2 && comuna ? 'Listo' : 'Pendiente'} done={name.trim().length >= 2 && Boolean(comuna)} />
              <SummaryRow label="Contacto directo" value={contactMethod} done={Boolean(whatsapp.trim() || email.trim())} />
              <SummaryRow label="Renta objetivo" value={expectedSalary >= SALARY_BOUNDS.min ? 'Flexible' : 'Pendiente'} done={expectedSalary >= SALARY_BOUNDS.min} />
              <SummaryRow label="Habilidades (opcional)" value={selectedSkills.length > 0 ? `${selectedSkills.length}/${MAX_SKILLS}` : 'Por descubrir'} done />
              <SummaryRow label="Áreas de interés (opcional)" value={interests.length > 0 ? `${interests.length}/${MAX_INTERESTS}` : 'Por descubrir'} done />
              <SummaryRow label="Prioridades (opcional)" value={priorities.length > 0 ? `${priorities.length}/${MAX_PRIORITIES}` : 'Por descubrir'} done />
              <SummaryRow label="Logros (opcional)" value={completedAchievements > 0 ? `${completedAchievements}` : 'Puedes agregarlos después'} done />
            </View>
            <View style={{ backgroundColor: colors.bgAlt, borderRadius: 14, padding: 12 }}>
              <AppText style={{ fontFamily: fonts.body, fontSize: 12, lineHeight: 18, color: colors.inkSoft }}>
                Con esto el motor calcula 4 componentes: habilidades (45%), logros (20%), condiciones (20%) e intereses (15%).
              </AppText>
            </View>
          </Card>

          <Card tone="lime" style={{ padding: 20, gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Feather name="sun" size={16} color="#3D560B" />
              <AppText style={{ fontFamily: fonts.bold, fontSize: 13, lineHeight: 18, color: '#3D560B' }}>3 tips para un buen match</AppText>
            </View>
            <TipRow text="Sé concreto: «Dashboard en Power BI» dice más que «manejo de datos»." />
            <TipRow text="Suma números: «reduje el reporte de 4 horas a 20 minutos» pesa más." />
            <TipRow text="No necesitas título ni práctica: proyectos propios, autoaprendizaje, pololos, voluntariados o cuidados también son evidencia." />
          </Card>

          <Card tone="surface" style={{ padding: 18, gap: 8, backgroundColor: colors.surfaceAlt }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Feather name="lock" size={14} color={colors.green} />
              <AppText variant="smallStrong" style={{ fontSize: 13 }}>
                Tus datos quedan en este dispositivo
              </AppText>
            </View>
            <AppText style={{ fontFamily: fonts.body, fontSize: 12, lineHeight: 18, color: colors.muted }}>
              No hay cuentas ni servidores. Tu WhatsApp y correo se usan solo para el contacto directo que tú decidas. Puedes editar tu perfil o borrar los datos locales cuando quieras.
            </AppText>
          </Card>
        </View>
      </View>
    </View>
  );
}

function SummaryRow({ label, value, done }: { label: string; value: string; done: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <View
        style={{
          width: 19,
          height: 19,
          borderRadius: 10,
          backgroundColor: done ? colors.green : colors.bgAlt,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Feather name={done ? 'check' : 'minus'} size={11} color={done ? colors.lime : colors.muted} />
      </View>
      <AppText style={{ flex: 1, fontFamily: fonts.medium, fontSize: 13, lineHeight: 18, color: colors.inkSoft }}>{label}</AppText>
      <AppText style={{ fontFamily: fonts.bold, fontSize: 12.5, lineHeight: 17, color: done ? colors.green : colors.muted }}>{value}</AppText>
    </View>
  );
}

function TipRow({ text }: { text: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
      <View style={{ width: 5, height: 5, borderRadius: 5, backgroundColor: '#6F8C19', marginTop: 7 }} />
      <AppText style={{ flex: 1, fontFamily: fonts.body, fontSize: 12.5, lineHeight: 19, color: '#3F5216' }}>{text}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  demoStrip: {
    marginTop: 18,
    backgroundColor: colors.limeSoft,
    borderColor: '#DDEBB4',
    borderWidth: 1,
    borderRadius: 20,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
  },
  achievementCard: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: radii.md,
    padding: 14,
    gap: 12,
  },
  logroNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.limeSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  formFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 24,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
});
