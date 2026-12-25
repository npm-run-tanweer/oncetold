/**
 * Every limit in the product, in one place. The
 * reasons are in docs/system-design.md, section 1.
 */
export const limits = {
  factCharacters: 500,
  factsPerSave: 10,
  factsPerFinish: 20,
  /** Facts a person can tick and change in one go. */
  factsPerSelection: 100,
  factsPerSpace: 20_000,
  replacedFactsPerFact: 10,

  spacesPerPerson: 20,
  spaceNameCharacters: 60,
  projectsPerSpace: 200,
  projectNameCharacters: 80,
  projectDescriptionCharacters: 300,
  nicknamesPerProject: 5,
  connectionLabelCharacters: 40,

  pinnedFactsPerProject: 10,
  pinnedFactsAboutPersonPerSpace: 5,

  summaryCharacters: 9500,
  projectListCharacters: 9500,
  /** Of these, for the facts about the person. */
  factsAboutPersonCharacters: 4000,

  searchWordings: 5,
  searchWordingCharacters: 200,
  searchResults: 20,
  factsPerPage: 50,
  activityRowsPerPage: 50,

  importLines: 200,

  /** The longest request that is read at all. */
  requestBytes: 256 * 1024,
  /** Without an account, a lot less is needed. */
  signInRequestBytes: 16 * 1024,
  /** The longest address that email itself allows. */
  emailCharacters: 254,

  callsPerMinute: 60,
  factChangesPerHour: 100,

  /**
   * Within an hour and until one is used. A visitor is an
   * email address together with where requests come from.
   */
  signInCodesPerVisitor: 5,
  signInCodesPerEmail: 10,
  signInCodeTries: 10,

  /** For each address that requests come from. */
  signInRequestsPerMinute: 20,
  renewalsPerMinute: 600,
  registrationsPerMinute: 30,
  newApplicationsPerMinute: 10,
  /** For everyone together. */
  applicationDescriptionsPerMinute: 3000,
  applicationDescriptionsAtOnce: 100,
  rememberedApplications: 10_000,

  similarityOfLookAlikes: 0.32,
  lookAlikesPerFact: 3,
  similarityOfProjectWhenReading: 0.7,
  similarityOfProjectWhenCreating: 0.5,
  similarityOfWords: 0.5,
} as const;
