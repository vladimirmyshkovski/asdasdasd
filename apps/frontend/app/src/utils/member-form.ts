export type MemberFormValues = { roleId: string };
export type MemberFormErrors = { roleId?: string; form?: string };

/**
 * A member is always created by accepting an invitation, so the only editable
 * field is the assigned role.
 */
export function validateMember(values: MemberFormValues): MemberFormErrors {
  const errors: MemberFormErrors = {};
  if (!values.roleId) {
    errors.roleId = 'Choose the role for this member.';
  }
  return errors;
}
