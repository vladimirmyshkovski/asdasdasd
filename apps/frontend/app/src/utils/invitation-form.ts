const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type InvitationFormValues = { email: string; roleId: string };
export type InvitationFormErrors = {
  email?: string;
  roleId?: string;
  form?: string;
};

export function validateInvitation(
  values: InvitationFormValues,
): InvitationFormErrors {
  const errors: InvitationFormErrors = {};

  const email = values.email.trim();
  if (!email) {
    errors.email = 'Enter the invitee email.';
  } else if (!EMAIL.test(email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!values.roleId) {
    errors.roleId = 'Choose the role the invitation grants.';
  }

  return errors;
}
