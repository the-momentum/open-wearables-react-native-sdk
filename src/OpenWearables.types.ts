export type OpenWearablesModuleEvents = {
  onLog: (params: LogEventPayload) => void;
  onAuthError: (params: AuthErrorEventPayload) => void;
};

export type LogEventPayload = {
  message: string;
};

export type AuthErrorEventPayload = {
  statusCode: number;
  message: string;
};

export enum OWLogLevel {
  None = 0,
  Always = 1,
  Debug = 2,
}

export enum HealthDataType {
  // Activity & Mobility
  Steps = "steps",
  DistanceWalkingRunning = "distanceWalkingRunning",
  DistanceCycling = "distanceCycling",
  FlightsClimbed = "flightsClimbed",
  WalkingSpeed = "walkingSpeed",
  WalkingStepLength = "walkingStepLength",
  WalkingAsymmetryPercentage = "walkingAsymmetryPercentage",
  WalkingDoubleSupportPercentage = "walkingDoubleSupportPercentage",
  SixMinuteWalkTestDistance = "sixMinuteWalkTestDistance",
  ActiveEnergy = "activeEnergy",
  BasalEnergy = "basalEnergy",

  // Heart & Cardiovascular
  HeartRate = "heartRate",
  RestingHeartRate = "restingHeartRate",
  HeartRateVariabilitySDNN = "heartRateVariabilitySDNN",
  Vo2Max = "vo2Max",
  OxygenSaturation = "oxygenSaturation",
  RespiratoryRate = "respiratoryRate",

  // Body Measurements
  BodyMass = "bodyMass",
  Height = "height",
  Bmi = "bmi",
  BodyFatPercentage = "bodyFatPercentage",
  LeanBodyMass = "leanBodyMass",
  WaistCircumference = "waistCircumference",
  BodyTemperature = "bodyTemperature",

  // Blood & Metabolic
  BloodGlucose = "bloodGlucose",
  InsulinDelivery = "insulinDelivery",
  BloodPressureSystolic = "bloodPressureSystolic",
  BloodPressureDiastolic = "bloodPressureDiastolic",
  BloodPressure = "bloodPressure",

  // Sleep & Mindfulness
  Sleep = "sleep",
  MindfulSession = "mindfulSession",

  // Reproductive Health
  MenstrualFlow = "menstrualFlow",
  IntermenstrualBleeding = "intermenstrualBleeding",
  InfrequentMenstrualCycles = "infrequentMenstrualCycles",
  IrregularMenstrualCycles = "irregularMenstrualCycles",
  PersistentIntermenstrualBleeding = "persistentIntermenstrualBleeding",
  ProlongedMenstrualPeriods = "prolongedMenstrualPeriods",
  CervicalMucusQuality = "cervicalMucusQuality",
  OvulationTestResult = "ovulationTestResult",
  ProgesteroneTestResult = "progesteroneTestResult",
  SexualActivity = "sexualActivity",
  Contraceptive = "contraceptive",
  Pregnancy = "pregnancy",
  PregnancyTestResult = "pregnancyTestResult",
  Lactation = "lactation",
  BleedingDuringPregnancy = "bleedingDuringPregnancy", // iOS 18.0+
  BleedingAfterPregnancy = "bleedingAfterPregnancy", // iOS 18.0+
  MenopausalState = "menopausalState", // iOS 27.0+
  BleedingAfterMenopause = "bleedingAfterMenopause", // iOS 27.0+
  BasalBodyTemperature = "basalBodyTemperature",

  // Symptoms
  AbdominalCramps = "abdominalCramps",
  Acne = "acne",
  AppetiteChanges = "appetiteChanges",
  BladderIncontinence = "bladderIncontinence",
  Bloating = "bloating",
  BreastPain = "breastPain",
  ChestTightnessOrPain = "chestTightnessOrPain",
  Chills = "chills",
  Constipation = "constipation",
  Coughing = "coughing",
  Diarrhea = "diarrhea",
  Dizziness = "dizziness",
  DrySkin = "drySkin",
  Fainting = "fainting",
  Fatigue = "fatigue",
  Fever = "fever",
  GeneralizedBodyAche = "generalizedBodyAche",
  HairLoss = "hairLoss",
  Headache = "headache",
  Heartburn = "heartburn",
  HotFlashes = "hotFlashes",
  LossOfSmell = "lossOfSmell",
  LossOfTaste = "lossOfTaste",
  LowerBackPain = "lowerBackPain",
  MemoryLapse = "memoryLapse",
  MoodChanges = "moodChanges",
  Nausea = "nausea",
  NightSweats = "nightSweats",
  PelvicPain = "pelvicPain",
  RapidPoundingOrFlutteringHeartbeat = "rapidPoundingOrFlutteringHeartbeat",
  RunnyNose = "runnyNose",
  ShortnessOfBreath = "shortnessOfBreath",
  SinusCongestion = "sinusCongestion",
  SkippedHeartbeat = "skippedHeartbeat",
  SleepChanges = "sleepChanges",
  SoreThroat = "soreThroat",
  VaginalDryness = "vaginalDryness",
  Vomiting = "vomiting",
  Wheezing = "wheezing",

  // Health Events
  AppleStandHour = "appleStandHour",
  AppleWalkingSteadinessEvent = "appleWalkingSteadinessEvent",
  EnvironmentalAudioExposureEvent = "environmentalAudioExposureEvent",
  HeadphoneAudioExposureEvent = "headphoneAudioExposureEvent",
  HighHeartRateEvent = "highHeartRateEvent",
  LowHeartRateEvent = "lowHeartRateEvent",
  IrregularHeartRhythmEvent = "irregularHeartRhythmEvent",
  LowCardioFitnessEvent = "lowCardioFitnessEvent",
  HandwashingEvent = "handwashingEvent",
  ToothbrushingEvent = "toothbrushingEvent",
  SleepApneaEvent = "sleepApneaEvent", // iOS 18.0+
  HypertensionEvent = "hypertensionEvent", // iOS 26.2+

  // Nutrition
  DietaryEnergyConsumed = "dietaryEnergyConsumed",
  DietaryCarbohydrates = "dietaryCarbohydrates",
  DietaryProtein = "dietaryProtein",
  DietaryFatTotal = "dietaryFatTotal",
  DietaryWater = "dietaryWater",

  // Workout
  Workout = "workout",

  // Aliases
  RestingEnergy = "restingEnergy",
  BloodOxygen = "bloodOxygen",
}

export type HealthDataProvider = {
  id: string;
  displayName: string;
  isAvailable: boolean;
};

export type StoredCredentials = {
  userId: string | null;
  accessToken: string | null;
  refreshToken: string | null;
  apiKey: string | null;
  host: string | null;
  /** Always null on iOS — the native SDK exposes no accessor for it yet. */
  customSyncUrl: string | null;
  isSyncActive: boolean;
  /** `"apple"` on iOS; `"google"` or `"samsung"` on Android; null when none is selected. */
  provider: string | null;
};

export type SyncStatus = {
  hasResumableSession: boolean;
  sentCount: number;
  completedTypes: number;
  isFullExport: boolean;
  /** False while the initial full historical export is still pending or in progress. */
  initialExportDone: boolean;
  /** True while a sync round is currently in flight. */
  isSyncing: boolean;
  /** ISO8601 timestamp of the current sync session, or null when there is none. */
  createdAt: string | null;
};
