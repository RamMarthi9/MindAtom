/** Keep the original secret usable while deployments adopt the MindAtom name. */
export function configuredPinPepper(environment: NodeJS.ProcessEnv) {
  const current = environment.MINDATOM_PIN_PEPPER
  const legacy = environment.SQLFLASHCARDS_PIN_PEPPER
  if (current !== undefined && legacy !== undefined && current !== legacy) {
    throw new Error('The current and legacy PIN pepper settings must contain the same stable secret.')
  }
  return current ?? legacy
}
