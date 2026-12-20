export function createUnavailableProvider() {
  return {
    isConfigured: () => false,
    async submit() {
      throw new Error('No rendering provider configured.');
    },
    async getStatus() {
      throw new Error('No rendering provider configured.');
    },
  };
}
