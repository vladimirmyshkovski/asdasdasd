insert Post {
  channel := <uuid>$channel,
  platform := Platform.Telegram,
  url := <str>$url
}
# with
#     currency := assert_exists(
#         assert_single(
#             (
#                 select base::Currency {
#                     symbol := <str>$symbol,
#                     name := <str>$name
#                 }
#             )
#         )
#     ),
#     price := assert_exists(
#         assert_single(
#             (
#                 select base::Amount {
#                     value := <str>$amount,
#                     currency := currency
#                 }
#             )
#         )
#     )
# insert Post {
#     channel := <uuid>$channel,
#     externalId := <str>$externalId,
#     platform := <Platform>$platform,
#     link := <str>$link,
#     price := price
# }
