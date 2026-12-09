select (
  update auth::Team
  filter .id = <uuid>$id
    and .organization.id = <uuid>$organizationId
  set {
    name := <str>$name if <str>$name != '' else .name,
    slug := <str>$slug if <str>$slug != '' else .slug,
    isPublic := <bool>$isPublic if <bool>$setIsPublic else .isPublic
  }
) {
  id,
  slug,
  name,
  isPublic,
  organization: { id }
}
