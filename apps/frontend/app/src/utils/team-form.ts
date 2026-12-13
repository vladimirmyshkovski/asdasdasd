export type TeamFormErrors = Record<string, string>;

export type TeamFormValues = {
  name: string;
  slug: string;
  isPublic: boolean;
};

/** Field errors for create/update; an empty object means the form is valid. */
export function validateTeam(values: TeamFormValues): TeamFormErrors {
  const errors: TeamFormErrors = {};

  if (!values.name.trim()) {
    errors.name = 'Enter the team name.';
  }

  return errors;
}
