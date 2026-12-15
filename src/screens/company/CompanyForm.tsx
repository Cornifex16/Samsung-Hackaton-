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
  COMMUNES,
  COMPANY_SIZES,
  DEFAULT_COMPANY_SALARY,
  EXPERIENCE_LEVEL_DESCRIPTIONS,
  EXPERIENCE_LEVELS,
  JOURNEYS,
  MODALITIES,
  PRIORITY_OPTIONS,
  SALARY_BOUNDS,
  SECTORS,
  SKILL_GROUPS,
  skillLabel,
} from '../../data/catalog';
import { COMPANY_EXAMPLES, SYNTHETIC_COMPANIES } from '../../data/synthetic';
import { extractSkillsFromText } from '../../lib/matching';
import { formatCLP } from '../../lib/format';
import { isValidEmail, isValidWhatsapp } from '../../lib/contact';
import type { CompanyProfile, CompanySize, ExperienceLevel, Journey, Modality } from '../../types';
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

const MAX_REQUIRED_SKILLS = 8;
const MAX_OFFERS = 3;

const STEP_META = [
  {
    label: 'Tu PYME',
    title: 'Partamos por tu PYME',
    subtitle: 'Cuéntanos quién eres, dónde están y cómo te contactan directo. Así el talento puede escribirte por WhatsApp o correo sin postulaciones.',
  },
  {
    label: 'La necesidad',
    title: '¿Qué necesitas resolver?',
    subtitle: 'Describe el puesto y el problema real. No hace falta exigir título ni práctica: el motor prioriza habilidades y evidencia. Menciona herramientas si aplica: las detectamos aunque no las marques.',
  },
  {
    label: 'Condiciones y sello',
    title: '¿Qué ofreces y cómo se trabaja aquí?',
    subtitle: 'Modalidad, jornada, renta flexible y lo que caracteriza a tu PYME. Con esto completamos el match.',
  },
];

interface FormErrors {
  name?: string;
  sector?: string;
  comuna?: string;
  whatsapp?: string;
  email?: string;
  contact?: string;
  roleTitle?: string;
  area?: string;
  needDescription?: string;
  skills?: string;
  salary?: string;
  offers?: string;
}

interface CompanyFormProps {
  initialProfile: CompanyProfile | null;
  onSaved: (profile: CompanyProfile) => void;
  onCancel?: () => void;
  onStepChange?: () => void;
}

export function CompanyForm({ initialProfile, onSaved, onCancel, onStepChange }: CompanyFormProps) {
  const { isMobile, isDesktop, isTablet, gutter } = useResponsive();
  const { saveCompanyProfile } = useApp();

  const [step, setStep] = useState(0);
  const [name, setName] = useState(initialProfile?.name ?? '');
  const [sector, setSector] = useState(initialProfile?.sector ?? '');
  const [size, setSize] = useState<CompanySize>(initialProfile?.size ?? 'Pequeña');
  const [comuna, setComuna] = useState(initialProfile?.comuna ?? '');
  const [contactName, setContactName] = useState(initialProfile?.contactName ?? '');
  const [whatsapp, setWhatsapp] = useState(initialProfile?.whatsapp ?? '');
  const [email, setEmail] = useState(initialProfile?.email ?? '');

  const [roleTitle, setRoleTitle] = useState(initialProfile?.roleTitle ?? '');
  const [area, setArea] = useState(initialProfile?.area ?? '');
  const [needDescription, setNeedDescription] = useState(initialProfile?.needDescription ?? '');
  const [selectedSkills, setSelectedSkills] = useState<string[]>(
    initialProfile ? [...initialProfile.requiredSkills, ...initialProfile.customSkills.map((label) => `custom:${label}`)] : [],
  );
  const [customSkillInput, setCustomSkillInput] = useState('');
  const [experience, setExperience] = useState<ExperienceLevel>(initialProfile?.experience ?? 'Sin experiencia previa');

  const [modality, setModality] = useState<Modality>(initialProfile?.modality ?? 'Híbrido');
  const [journey, setJourney] = useState<Journey>(initialProfile?.journey ?? 'Full-time');
  const [salary, setSalary] = useState(initialProfile?.salary ?? DEFAULT_COMPANY_SALARY);
  const [vacancies, setVacancies] = useState(initialProfile?.vacancies ?? 1);
  const [offers, setOffers] = useState<string[]>(initialProfile?.offers ?? []);
  const [errors, setErrors] = useState<FormErrors>({});

  const clearError = (key: keyof FormErrors) => {
    setErrors((previous) => (previous[key] ? { ...previous, [key]: undefined } : previous));
  };

  const goToStep = (nextStep: number) => {
    setErrors({});
    setStep(nextStep);
    onStepChange?.();
  };

  const selectedCustom = selectedSkills.filter((id) => id.startsWith('custom:'));
  const selectedCatalogCount = selectedSkills.length - selectedCustom.length;

  const toggleSkill = (id: string) => {
    if (selectedSkills.includes(id)) {
      setSelectedSkills(selectedSkills.filter((item) => item !== id));
      clearError('skills');
      return;
    }
    if (selectedSkills.length >= MAX_REQUIRED_SKILLS) {
      setErrors((previous) => ({ ...previous, skills: `Puedes elegir hasta ${MAX_REQUIRED_SKILLS} habilidades requeridas.` }));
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

  const toggleOffer = (offer: string) => {
    if (offers.includes(offer)) {
      setOffers(offers.filter((item) => item !== offer));
      clearError('offers');
      return;
    }
    if (offers.length >= MAX_OFFERS) return;
    setOffers([...offers, offer]);
    clearError('offers');
  };

  const detectedSkills = extractSkillsFromText(needDescription).filter(
    (id) => !selectedSkills.includes(id) && !selectedSkills.includes(`custom:${skillLabel(id)}`),
  );

  const validateStep = (stepIndex: number): boolean => {
    const nextErrors: FormErrors = {};
    if (stepIndex === 0) {
      if (name.trim().length < 2) nextErrors.name = 'Escribe el nombre de tu PYME.';
      if (!sector) nextErrors.sector = 'Elige el rubro o sector.';
      if (!comuna) nextErrors.comuna = 'Elige la comuna donde está tu PYME.';
      if (whatsapp.trim() && !isValidWhatsapp(whatsapp)) {
        nextErrors.whatsapp = 'Ingresa un WhatsApp válido con código de país (entre 8 y 15 dígitos, ej: +56 9 1234 5678).';
      }
      if (email.trim() && !isValidEmail(email)) {
        nextErrors.email = 'Ingresa un correo válido, ej: contacto@tupyme.cl.';
      }
      if (!whatsapp.trim() && !email.trim()) {
        nextErrors.contact = 'Agrega al menos un medio de contacto directo: WhatsApp o correo.';
      }
    }
    if (stepIndex === 1) {
      if (roleTitle.trim().length < 3) nextErrors.roleTitle = 'Escribe el nombre del puesto o rol (mínimo 3 caracteres).';
      if (!area) nextErrors.area = 'Elige el área principal de la vacante.';
      if (needDescription.trim().length < 25) nextErrors.needDescription = 'Describe la necesidad con al menos 25 caracteres.';
      if (experience !== 'Sin experiencia previa' && selectedSkills.length < 2) nextErrors.skills = 'Marca al menos 2 habilidades requeridas.';
    }
    if (stepIndex === 2) {
      if (!salary || salary < SALARY_BOUNDS.min || salary > SALARY_BOUNDS.max) {
        nextErrors.salary = `Ingresa una renta ofrecida entre ${formatCLP(SALARY_BOUNDS.min)} y ${formatCLP(SALARY_BOUNDS.max)}. Puedes usar cualquier monto líquido mensual.`;
      }
      if (offers.length === 0) nextErrors.offers = 'Elige al menos 1 sello o beneficio de tu PYME.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const finish = () => {
    const catalogSkills = selectedSkills.filter((id) => !id.startsWith('custom:'));
    const customSkills = selectedSkills.filter((id) => id.startsWith('custom:')).map((id) => id.slice(7).trim());
    const profile: CompanyProfile = {
      id: initialProfile?.id ?? 'empresa-local',
      name: name.trim(),
      sector,
      size,
      comuna,
      contactName: contactName.trim(),
      whatsapp: whatsapp.trim(),
      email: email.trim(),
      roleTitle: roleTitle.trim(),
      area,
      needDescription: needDescription.trim(),
      requiredSkills: catalogSkills,
      customSkills,
      experience,
      modality,
      journey,
      salary,
      vacancies,
      offers: [...offers],
      isExample: false,
    };
    saveCompanyProfile(profile);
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

  const loadExample = (companyId: string) => {
    const base = SYNTHETIC_COMPANIES.find((company) => company.id === companyId);
    if (!base) return;
    const example: CompanyProfile = {
      ...base,
      requiredSkills: [...base.requiredSkills],
      customSkills: [...base.customSkills],
      offers: [...base.offers],
      isExample: true,
    };
    saveCompanyProfile(example);
    onSaved(example);
  };

  const meta = STEP_META[step];
  const contactMethod = whatsapp.trim() && email.trim() ? 'WhatsApp + correo' : whatsapp.trim() ? 'WhatsApp' : email.trim() ? 'Correo' : 'Pendiente';

  return (
    <View style={{ width: '100%', maxWidth: layout.maxWidth, alignSelf: 'center', paddingHorizontal: gutter }}>
      <PageHeader
        accent="company"
        eyebrow={initialProfile ? 'SOY PYME · EDITAR NECESIDAD' : 'SOY PYME'}
        icon="briefcase"
        title={
          initialProfile
            ? 'Ajusta tu necesidad y recalcula los candidatos.'
            : 'Cuéntanos qué necesita tu PYME y qué puedes ofrecer.'
        }
        subtitle={
          initialProfile
            ? 'Cambia lo que necesites. Al guardar, el motor vuelve a cruzar tu necesidad con los perfiles disponibles.'
            : 'Completa la ficha en 3 pasos. Te mostraremos talento joven rankeado por afinidad y podrás hablar directo por WhatsApp o correo, sin postulaciones.'
        }
        right={<Pill label="Ficha local · sin registro" tone="outline" icon="shield" size="md" />}
      />

      {onCancel ? (
        <View style={{ marginTop: 12 }}>
          <TextLink label="Volver a los candidatos sin cambios" icon="arrow-left" iconPosition="left" onPress={onCancel} />
        </View>
      ) : null}

      {/* Demo strip */}
      <View style={styles.demoStrip}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 9, flex: 1, minWidth: 220 }}>
          <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: colors.coral, alignItems: 'center', justifyContent: 'center' }}>
            <Feather name="zap" size={14} color={colors.ink} />
          </View>
          <View style={{ flex: 1, gap: 1 }}>
            <AppText variant="smallStrong" style={{ fontSize: 13.5 }}>
              ¿Sin tiempo para llenar todo?
            </AppText>
            <AppText style={{ fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: colors.muted }}>
              Prueba con una PYME de ejemplo y mira el ranking de candidatos al instante.
            </AppText>
          </View>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {COMPANY_EXAMPLES.map((example) => (
            <Button
              key={example.key}
              label={example.label}
              icon="play"
              iconPosition="left"
              variant="soft"
              size="sm"
              onPress={() => loadExample(example.companyId)}
            />
          ))}
        </View>
      </View>

      <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: isMobile ? 16 : 22, marginTop: 18, alignItems: 'flex-start' }}>
        {/* Main form card */}
        <Card elevated style={{ flex: 1, width: '100%', padding: isMobile ? 18 : isTablet ? 26 : 30 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 8 }}>
            <AppText variant="tiny" style={{ color: colors.coralDark }}>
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
                    backgroundColor: index === step ? colors.coralDark : index < step ? colors.coral : colors.bgDeep,
                  }}
                />
              ))}
            </View>
          </View>
          <StepProgress current={step} total={3} accent="coral" />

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
                  <Field label="Nombre de la PYME" required error={errors.name} style={{ flex: 1.2 }}>
                    <Input
                      value={name}
                      onChangeText={(text) => {
                        setName(text);
                        clearError('name');
                      }}
                      placeholder="Ej: DataWise Consultores"
                      maxLength={60}
                      invalid={Boolean(errors.name)}
                      accessibilityLabel="Nombre de la PYME"
                    />
                  </Field>
                  <Field label="Persona de contacto" hint="opcional" style={{ flex: 1 }}>
                    <Input
                      value={contactName}
                      onChangeText={setContactName}
                      placeholder="Ej: Paula Méndez"
                      maxLength={50}
                      accessibilityLabel="Persona de contacto"
                    />
                  </Field>
                </View>

                <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: 16 }}>
                  <Field label="WhatsApp de contacto" hint="opcional · con código de país" error={errors.whatsapp} style={{ flex: 1 }}>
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
                      accessibilityLabel="WhatsApp de contacto de la PYME"
                    />
                  </Field>
                  <Field label="Correo de contacto" hint="opcional · si no usan WhatsApp" error={errors.email} style={{ flex: 1 }}>
                    <Input
                      value={email}
                      onChangeText={(text) => {
                        setEmail(text);
                        clearError('email');
                        clearError('contact');
                      }}
                      placeholder="Ej: contacto@tupyme.cl"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      maxLength={80}
                      invalid={Boolean(errors.email || errors.contact)}
                      accessibilityLabel="Correo de contacto de la PYME"
                    />
                  </Field>
                </View>
                {errors.contact ? (
                  <Notice tone="danger" title="Agrega un medio de contacto">
                    {errors.contact}
                  </Notice>
                ) : null}
                <AppText style={{ fontFamily: fonts.body, fontSize: 11.5, lineHeight: 17, color: colors.muted }}>
                  El talento usará este WhatsApp o correo para hablar directo contigo. En esta demo son datos de ejemplo; no uses datos reales.
                </AppText>

                <Field label="Rubro o sector" required error={errors.sector}>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {SECTORS.map((item) => (
                      <Chip
                        key={item}
                        label={item}
                        compact
                        accent="coral"
                        selected={sector === item}
                        onPress={() => {
                          setSector(item);
                          clearError('sector');
                        }}
                      />
                    ))}
                  </View>
                </Field>

                <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: 18 }}>
                  <Field label="Tamaño de la PYME" hint="según número de trabajadores" style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                      {COMPANY_SIZES.map((item) => (
                        <Chip key={item} label={item} accent="coral" selected={size === item} onPress={() => setSize(item)} />
                      ))}
                    </View>
                  </Field>
                  <View style={{ flex: 1.3 }}>
                    <Field label="Comuna" required error={errors.comuna}>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                        {COMMUNES.slice(0, 6).map((commune) => (
                          <Chip
                            key={commune.name}
                            label={commune.name}
                            compact
                            accent="coral"
                            selected={comuna === commune.name}
                            onPress={() => {
                              setComuna(commune.name);
                              clearError('comuna');
                            }}
                          />
                        ))}
                      </View>
                    </Field>
                  </View>
                </View>
                <Field label="Otras comunas" hint="si tu PYME está fuera de la Región Metropolitana o en otra comuna">
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {COMMUNES.slice(6).map((commune) => (
                      <Chip
                        key={commune.name}
                        label={commune.name}
                        compact
                        accent="coral"
                        selected={comuna === commune.name}
                        onPress={() => {
                          setComuna(commune.name);
                          clearError('comuna');
                        }}
                      />
                    ))}
                  </View>
                </Field>
              </>
            ) : null}

            {step === 1 ? (
              <>
                <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: 16 }}>
                  <Field label="Nombre del puesto o rol" required error={errors.roleTitle} style={{ flex: 1.1 }}>
                    <Input
                      value={roleTitle}
                      onChangeText={(text) => {
                        setRoleTitle(text);
                        clearError('roleTitle');
                      }}
                      placeholder="Ej: Trainee en análisis de datos"
                      maxLength={70}
                      invalid={Boolean(errors.roleTitle)}
                      accessibilityLabel="Nombre del puesto o rol"
                    />
                  </Field>
                  <View style={{ flex: 1 }}>
                    <Field label="Área principal" required error={errors.area}>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                        {AREAS.map((item) => (
                          <Chip
                            key={item}
                            label={item}
                            compact
                            accent="coral"
                            selected={area === item}
                            onPress={() => {
                              setArea(item);
                              clearError('area');
                            }}
                          />
                        ))}
                      </View>
                    </Field>
                  </View>
                </View>

                <Field
                  label="¿Qué necesita resolver tu PYME?"
                  hint={`${needDescription.trim().length} caracteres · mínimo 25`}
                  required
                  error={errors.needDescription}
                >
                  <Input
                    value={needDescription}
                    onChangeText={(text) => {
                      setNeedDescription(text);
                      clearError('needDescription');
                    }}
                    placeholder="Ej: Necesitamos ordenar las bases de ventas de clientes, automatizar reportes en Excel y construir tableros en Power BI. Trabajo con mentoría y uso de Python y SQL."
                    multiline
                    maxLength={650}
                    invalid={Boolean(errors.needDescription)}
                    accessibilityLabel="Descripción de la necesidad"
                  />
                  {detectedSkills.length > 0 ? (
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: colors.skySoft, borderRadius: 13, paddingVertical: 9, paddingHorizontal: 11, marginTop: 2 }}>
                      <Feather name="search" size={14} color={colors.skyDark} style={{ marginTop: 2 }} />
                      <AppText style={{ flex: 1, fontFamily: fonts.body, fontSize: 12, lineHeight: 18, color: colors.skyDark }}>
                        El motor también detectó en tu descripción: <AppText style={{ fontFamily: fonts.bold, fontSize: 12, lineHeight: 18, color: colors.skyDark }}>{detectedSkills.map((id) => skillLabel(id)).join(', ')}</AppText>. Se cruzarán con el perfil aunque no los marques.
                      </AppText>
                    </View>
                  ) : null}
                </Field>

                <Field
                  label="Habilidades requeridas"
                  hint={`${experience === 'Sin experiencia previa' ? 'opcional' : 'elige al menos 2'} · hasta ${MAX_REQUIRED_SKILLS} · seleccionadas: ${selectedSkills.length}/${MAX_REQUIRED_SKILLS}`}
                  required={experience !== 'Sin experiencia previa'}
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
                              accent="coral"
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
                            <Chip key={id} label={id.slice(7)} accent="coral" selected onPress={() => toggleSkill(id)} />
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
                        accessibilityLabel="Agregar otra habilidad requerida"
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
                      Habilidades del catálogo: {selectedCatalogCount}. Las personalizadas también se cruzan con las habilidades y la evidencia del talento, sin exigir título ni práctica.
                    </AppText>
                  </View>
                </Field>

                <Field label="Experiencia que realmente necesitas" hint="sin título obligatorio · prioriza potencial">
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {EXPERIENCE_LEVELS.map((item) => (
                      <OptionCard
                        key={item}
                        label={item}
                        description={EXPERIENCE_LEVEL_DESCRIPTIONS[item]}
                        accent="coral"
                        selected={experience === item}
                        onPress={() => setExperience(item)}
                      />
                    ))}
                  </View>
                  <AppText style={{ fontFamily: fonts.body, fontSize: 11.5, lineHeight: 17, color: colors.muted }}>
                    Las personas sin título ni práctica también pueden tener habilidades y evidencia. Si tu necesidad no exige experiencia formal, elige «Sin experiencia previa» y te mostraremos más talento con potencial.
                  </AppText>
                </Field>
              </>
            ) : null}

            {step === 2 ? (
              <>
                <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: 18 }}>
                  <Field label="Modalidad de trabajo" style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                      {MODALITIES.map((item) => (
                        <Chip key={item} label={item} accent="coral" selected={modality === item} onPress={() => setModality(item)} />
                      ))}
                    </View>
                  </Field>
                  <Field label="Jornada" style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                      {JOURNEYS.map((item) => (
                        <Chip key={item} label={item} accent="coral" selected={journey === item} onPress={() => setJourney(item)} />
                      ))}
                    </View>
                  </Field>
                </View>

                <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: 18 }}>
                  <Field
                    label="Renta ofrecida"
                    hint="monto líquido mensual · flexible"
                    error={errors.salary}
                    style={{ flex: 1.4 }}
                  >
                    <SalaryInput
                      value={salary}
                      onChange={(value) => {
                        setSalary(value);
                        clearError('salary');
                      }}
                      accent="coral"
                      min={SALARY_BOUNDS.min}
                      max={SALARY_BOUNDS.max}
                      step={SALARY_BOUNDS.step}
                      invalid={Boolean(errors.salary)}
                      accessibilityLabel="Renta ofrecida mensual en pesos chilenos"
                    />
                    <AppText style={{ fontFamily: fonts.body, fontSize: 11.5, lineHeight: 17, color: colors.muted }}>
                      Escribe el monto real o ajústalo con − / +. No usamos rangos cerrados: el motor compara tu oferta con la renta objetivo de cada persona.
                    </AppText>
                  </Field>
                  <Field label="Vacantes disponibles" style={{ flex: 0.8 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11 }}>
                      <Pressable
                        onPress={() => setVacancies(Math.max(1, vacancies - 1))}
                        accessibilityRole="button"
                        accessibilityLabel="Quitar una vacante"
                        style={({ pressed }) => [styles.stepperButton, pressed && { opacity: 0.65 }, vacancies <= 1 && { opacity: 0.35 }]}
                      >
                        <Feather name="minus" size={16} color={colors.ink} />
                      </Pressable>
                      <View style={{ minWidth: 62, alignItems: 'center' }}>
                        <AppText style={{ fontFamily: fonts.extrabold, fontSize: 22, lineHeight: 26, color: colors.ink }}>{vacancies}</AppText>
                        <AppText style={{ fontFamily: fonts.body, fontSize: 11, lineHeight: 15, color: colors.muted }}>
                          {vacancies === 1 ? 'vacante' : 'vacantes'}
                        </AppText>
                      </View>
                      <Pressable
                        onPress={() => setVacancies(Math.min(9, vacancies + 1))}
                        accessibilityRole="button"
                        accessibilityLabel="Agregar una vacante"
                        style={({ pressed }) => [styles.stepperButton, pressed && { opacity: 0.65 }, vacancies >= 9 && { opacity: 0.35 }]}
                      >
                        <Feather name="plus" size={16} color={colors.ink} />
                      </Pressable>
                    </View>
                  </Field>
                </View>

                <Field
                  label="Sello de tu PYME"
                  hint={`elige hasta ${MAX_OFFERS} · seleccionados: ${offers.length}/${MAX_OFFERS}`}
                  required
                  error={errors.offers}
                >
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {PRIORITY_OPTIONS.map((option) => {
                      const isSelected = offers.includes(option.id);
                      return (
                        <OptionCard
                          key={option.id}
                          label={option.id}
                          description={option.description}
                          accent="coral"
                          selected={isSelected}
                          disabled={!isSelected && offers.length >= MAX_OFFERS}
                          onPress={() => toggleOffer(option.id)}
                        />
                      );
                    })}
                  </View>
                </Field>

                <Notice tone="coral" title="Un detalle que suma" icon="heart">
                  <AppText variant="small" style={{ color: '#8A321E' }}>
                    Los sellos se comparan con lo que valora el talento. Una PYME que declara mentoría o flexibilidad atrae mejores matches con jóvenes que buscan su primera experiencia.
                  </AppText>
                </Notice>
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
              label={step < 2 ? 'Siguiente' : 'Encontrar talento'}
              icon={step < 2 ? 'arrow-right' : 'users'}
              variant={step < 2 ? 'dark' : 'coral'}
              size="lg"
              onPress={handleNext}
              style={{ flexGrow: isMobile ? 1 : 0, minWidth: isMobile ? 0 : 190 }}
            />
          </View>
        </Card>

        {/* Sidebar */}
        <View style={{ width: isDesktop ? 320 : '100%', gap: 14 }}>
          <Card style={{ padding: 20, gap: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <AppText variant="tiny">TU FICHA EN CONSTRUCCIÓN</AppText>
              <Feather name="briefcase" size={15} color={colors.coralDark} />
            </View>
            <View style={{ gap: 11 }}>
              <SummaryRow
                label="Datos de la PYME"
                value={name.trim().length >= 2 && sector && comuna ? 'Listo' : 'Pendiente'}
                done={name.trim().length >= 2 && Boolean(sector) && Boolean(comuna)}
                accent="coral"
              />
              <SummaryRow
                label="Contacto directo"
                value={contactMethod}
                done={Boolean(whatsapp.trim() || email.trim())}
                accent="coral"
              />
              <SummaryRow
                label="Necesidad descrita"
                value={roleTitle.trim().length >= 3 && needDescription.trim().length >= 25 ? 'Lista' : 'Pendiente'}
                done={roleTitle.trim().length >= 3 && needDescription.trim().length >= 25}
                accent="coral"
              />
              <SummaryRow
                label="Habilidades requeridas"
                value={`${selectedSkills.length}/${MAX_REQUIRED_SKILLS}`}
                done={experience === 'Sin experiencia previa' || selectedSkills.length >= 2}
                accent="coral"
              />
              <SummaryRow label="Sello y condiciones" value={`${offers.length}/${MAX_OFFERS}`} done={offers.length > 0} accent="coral" />
              <SummaryRow
                label="Experiencia requerida"
                value={
                  experience === 'Sin experiencia previa'
                    ? 'Sin previa'
                    : experience === 'Proyectos o autoaprendizaje'
                      ? 'Proyectos'
                      : 'Hasta 1 año'
                }
                done
                accent="coral"
              />
            </View>
            <View style={{ backgroundColor: colors.bgAlt, borderRadius: 14, padding: 12 }}>
              <AppText style={{ fontFamily: fonts.body, fontSize: 12, lineHeight: 18, color: colors.inkSoft }}>
                Con esta ficha el motor calcula habilidades (45%), logros y evidencia (20%), condiciones (20%) e intereses y cultura (15%).
              </AppText>
            </View>
          </Card>

          <Card tone="coral" style={{ padding: 20, gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Feather name="sun" size={16} color="#8A321E" />
              <AppText style={{ fontFamily: fonts.bold, fontSize: 13, lineHeight: 18, color: '#8A321E' }}>3 tips para mejores candidatos</AppText>
            </View>
            <TipRow text="Describe el problema real, no solo el cargo: «reducir tiempos de despacho» orienta mejor el match." />
            <TipRow text="Marca las habilidades clave y menciona herramientas en la descripción: el motor las detecta." />
            <TipRow text="No exijas título ni práctica si el puesto no lo necesita: las personas sin experiencia formal también pueden tener evidencia y potencial." />
          </Card>

          <Card style={{ padding: 18, gap: 8, backgroundColor: colors.surfaceAlt }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Feather name="lock" size={14} color={colors.coralDark} />
              <AppText variant="smallStrong" style={{ fontSize: 13 }}>
                Tu ficha queda en este dispositivo
              </AppText>
            </View>
            <AppText style={{ fontFamily: fonts.body, fontSize: 12, lineHeight: 18, color: colors.muted }}>
              No hay cuentas ni servidores. Tu WhatsApp y correo se usan para que el talento te escriba directo. Puedes editar la necesidad o borrar los datos locales cuando quieras.
            </AppText>
          </Card>
        </View>
      </View>
    </View>
  );
}

function SummaryRow({ label, value, done, accent }: { label: string; value: string; done: boolean; accent: 'coral' }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <View
        style={{
          width: 19,
          height: 19,
          borderRadius: 10,
          backgroundColor: done ? colors.coralDark : colors.bgAlt,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Feather name={done ? 'check' : 'minus'} size={11} color={done ? colors.white : colors.muted} />
      </View>
      <AppText style={{ flex: 1, fontFamily: fonts.medium, fontSize: 13, lineHeight: 18, color: colors.inkSoft }}>{label}</AppText>
      <AppText style={{ fontFamily: fonts.bold, fontSize: 12.5, lineHeight: 17, color: done ? colors.coralDark : colors.muted }}>{value}</AppText>
    </View>
  );
}

function TipRow({ text }: { text: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
      <View style={{ width: 5, height: 5, borderRadius: 5, backgroundColor: colors.coral, marginTop: 7 }} />
      <AppText style={{ flex: 1, fontFamily: fonts.body, fontSize: 12.5, lineHeight: 19, color: '#6D2E1E' }}>{text}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  demoStrip: {
    marginTop: 18,
    backgroundColor: colors.coralTint,
    borderColor: '#FFD9CD',
    borderWidth: 1,
    borderRadius: 20,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
  },
  stepperButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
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
