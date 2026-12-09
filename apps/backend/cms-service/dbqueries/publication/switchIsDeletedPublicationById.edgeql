update Publication
filter .id = <uuid>$id and .organizationId = <uuid>$organizationId
set{
    isDeleted := <bool>$isDeleted
};