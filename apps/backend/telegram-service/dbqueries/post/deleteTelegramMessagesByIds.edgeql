with
    ids := <array<uuid>>$arrayIds,
delete TelegramMessage
filter .id in array_unpack(ids)