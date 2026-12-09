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
  // MARK: - Shared
  Steps = "steps",
  DistanceWalkingRunning = "distanceWalkingRunning",
  DistanceCycling = "distanceCycling",
  FlightsClimbed = "flightsClimbed",
  ActiveEnergy = "activeEnergy",
  BasalEnergy = "basalEnergy",
  HeartRate = "heartRate",
  RestingHeartRate = "restingHeartRate",
  HeartRateVariabilitySDNN = "heartRateVariabilitySDNN",
  Vo2Max = "vo2Max",
  OxygenSaturation = "oxygenSaturation",
  RespiratoryRate = "respiratoryRate",
  BodyMass = "bodyMass",
  Height = "height",
  Bmi = "bmi",
  BodyFatPercentage = "bodyFatPercentage",
  LeanBodyMass = "leanBodyMass",
  BodyTemperature = "bodyTemperature",
  BloodGlucose = "bloodGlucose",
  BloodPressureSystolic = "bloodPressureSystolic",
  BloodPressureDiastolic = "bloodPressureDiastolic",
  BloodPressure = "bloodPressure",
  Sleep = "sleep",
  DietaryWater = "dietaryWater",
  RunningPower = "runningPower",
  CyclingPower = "cyclingPower",
  CyclingCadence = "cyclingCadence",
  CyclingSpeed = "cyclingSpeed",
  Workout = "workout",

  // MARK: - iOS only
  WalkingSpeed = "walkingSpeed",
  WalkingStepLength = "walkingStepLength",
  WalkingAsymmetryPercentage = "walkingAsymmetryPercentage",
  WalkingDoubleSupportPercentage = "walkingDoubleSupportPercentage",
  SixMinuteWalkTestDistance = "sixMinuteWalkTestDistance",
  HeartRateVariabilityRMSSD = "heartRateVariabilityRMSSD",
  HeartRateRecoveryOneMinute = "heartRateRecoveryOneMinute",
  WaistCircumference = "waistCircumference",
  InsulinDelivery = "insulinDelivery",
  MindfulSession = "mindfulSession",
  MenstrualFlow = "menstrualFlow",
  CervicalMucusQuality = "cervicalMucusQuality",
  OvulationTestResult = "ovulationTestResult",
  SexualActivity = "sexualActivity",
  DietaryEnergyConsumed = "dietaryEnergyConsumed",
  DietaryCarbohydrates = "dietaryCarbohydrates",
  DietaryFiber = "dietaryFiber",
  DietarySugar = "dietarySugar",
  DietaryProtein = "dietaryProtein",
  DietaryFatTotal = "dietaryFatTotal",
  DietaryFatSaturated = "dietaryFatSaturated",
  DietaryFatMonounsaturated = "dietaryFatMonounsaturated",
  DietaryFatPolyunsaturated = "dietaryFatPolyunsaturated",
  DietaryCholesterol = "dietaryCholesterol",
  DietarySodium = "dietarySodium",
  DietaryPotassium = "dietaryPotassium",
  DietaryChloride = "dietaryChloride",
  DietaryCaffeine = "dietaryCaffeine",
  DietaryCalcium = "dietaryCalcium",
  DietaryIron = "dietaryIron",
  DietaryMagnesium = "dietaryMagnesium",
  DietaryPhosphorus = "dietaryPhosphorus",
  DietaryVitaminA = "dietaryVitaminA",
  DietaryVitaminB6 = "dietaryVitaminB6",
  DietaryVitaminB12 = "dietaryVitaminB12",
  DietaryVitaminC = "dietaryVitaminC",
  DietaryVitaminD = "dietaryVitaminD",
  DietaryVitaminE = "dietaryVitaminE",
  DietaryVitaminK = "dietaryVitaminK",
  DietaryThiamin = "dietaryThiamin",
  DietaryRiboflavin = "dietaryRiboflavin",
  DietaryNiacin = "dietaryNiacin",
  DietaryFolate = "dietaryFolate",
  DietaryBiotin = "dietaryBiotin",
  DietaryPantothenicAcid = "dietaryPantothenicAcid",
  DietaryZinc = "dietaryZinc",
  DietaryCopper = "dietaryCopper",
  DietaryManganese = "dietaryManganese",
  DietarySelenium = "dietarySelenium",
  DietaryChromium = "dietaryChromium",
  DietaryMolybdenum = "dietaryMolybdenum",
  DietaryIodine = "dietaryIodine",
  Food = "food",
  RunningVerticalOscillation = "runningVerticalOscillation",
  RunningGroundContactTime = "runningGroundContactTime",
  CyclingFunctionalThresholdPower = "cyclingFunctionalThresholdPower",
  WorkoutEffortScore = "workoutEffortScore",
  EstimatedWorkoutEffortScore = "estimatedWorkoutEffortScore",
  RestingEnergy = "restingEnergy",
  BloodOxygen = "bloodOxygen",

  // MARK: - Android only
  RunningSpeed = "runningSpeed",
  TotalEnergy = "totalEnergy",
}

export type ConfigureOptions = {
  customSyncURL?: string;
  tokenRefreshURL?: string;
};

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
