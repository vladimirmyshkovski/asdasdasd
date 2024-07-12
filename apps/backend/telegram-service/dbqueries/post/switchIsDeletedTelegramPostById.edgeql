update TelegramPost
filter .id = <uuid>$id
set{
    isDeleted := <bool>$isDeleted
};