select Publication { id }
filter .id = <uuid>$id
offset <optional int64>$offset
limit <optional int64>$limit
# with publications := (
#     select Publication {
#         stat: {
#             viewsCount,
#             pricePerView,
#             amount,
#             currency: {
#                 symbol,
#                 name
#             },
#             views: {
#                 date,
#                 viewsGrowth
#             }
#         }
#     }
#     filter .tags in <array<uuid>>$tags
# )
# select publications {
#     stat: {
#         viewsCount,
#         pricePerView,
#         amount,
#         currency: {
#             symbol,
#             name
#         },
#         views: {
#             date,
#             viewsGrowth
#         }
#     }
# }.stat
