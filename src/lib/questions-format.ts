export function formatCompanyLabel(company: string): string {
  const map: Record<string, string> = {
    openai: 'OpenAI',
    spacex: 'SpaceX',
    google: 'Google',
    anthropic: 'Anthropic',
    roblox: 'Roblox',
    amazon: 'Amazon',
    meta: 'Meta',
    nvidia: 'Nvidia',
    apple: 'Apple',
    snowflake: 'Snowflake',
    netflix: 'Netflix',
    microsoft: 'Microsoft',
    pinterest: 'Pinterest',
  };
  const key = company.toLowerCase();
  return map[key] || key.charAt(0).toUpperCase() + key.slice(1);
}
