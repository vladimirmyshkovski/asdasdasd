# Task #253: order/execution update and cancel end to end

**Status**: Done
**Branch**: `253-order-execution-update-cancel`

---

## Description

Orders (`PublicationJoinsOrder`, `PublicationViewsOrder`,
`PublicationEmojisOrder`) and their `PublicationActionOrderExecution` rows can
only be created and read. There is no way to correct the scheduled window, the
execution actor or to cancel an order/execution, and the order/execution
GraphQL models do not even expose the dates or the execution status. This is
the last `order/execution update and cancel` backend prerequisite of #247
(invoice update/delete belongs to payment-service and stays out of scope: WIP).

## Draft Plan

1. `libs/proto/cms/order.proto`: add `UpdatePublicationOrder`
   (optional startDate/endDate; empty keeps the stored value),
   `CancelPublicationOrder`, `UpdatePublicationOrderExecution`
   (optional actor/startDate/endDate), `CancelPublicationOrderExecution` and
   their request/success/error/response messages; extend execution get-by-id
   success responses with `status` and order get-by-id model exposure stays
   compatible. Error enum gains order/execution not found and invalid state.
2. cms-service: `updatePublicationOrder.edgeql`,
   `cancelPublicationOrder.edgeql`, `cancelPublicationOrderExecutions.edgeql`
   (cascade pending executions when an order is canceled),
   `updatePublicationOrderExecution.edgeql`,
   `cancelPublicationOrderExecution.edgeql`; regenerate edgeql queries; the
   service validates merged date ranges, rejects updates/cancels in terminal
   states (Completed; already Canceled is idempotent), and runs the cancel
   cascade in a transaction; controller maps errors to proto `oneof error`;
   unit tests for merge/validation/state/cascade.
3. api-gateway: `UpdatePublicationOrderInput`,
   `UpdatePublicationOrderExecutionInput`, generic `updatePublicationOrder`,
   `cancelPublicationOrder`, `updatePublicationOrderExecution`,
   `cancelPublicationOrderExecution` mutations with `CmsPostUpdate`
   permission; execution getters return status; order/execution models expose
   `startDate`/`endDate`; `schema.gql` regenerated.
4. `libs/gql`: mutation wrappers, select `status`/dates in the order and
   execution queries, regenerate/build.
5. frontend app: `utils/order-form.ts` update validators + tests, card
   Update/Cancel actions, `/cms/orders/[id]/update`, `/cms/orders/[id]/cancel`,
   `/cms/executions/[id]/update`, `/cms/executions/[id]/cancel` routes with
   plain POST fallback and redirect; execution card shows status/dates; actor
   select on execution update; `docs/frontend/APP.md` rows.
6. TASKS progress.

## Notes

Merged in PR #311 → `a4a437b6e` (2026-12-16).

- A blank date field keeps the stored value; the merged start < end range is
  validated before the DB sees it.
- Canceling an order cancels its Created/Processed executions in the same
  transaction. Canceling a Completed order/execution is rejected; repeating
  cancel on an already Canceled row succeeds without changes.
- Updating a Canceled or Completed order/execution is rejected.
- Tenant scope comes from the gateway metadata (cms-service overwrites
  `organizationId` in `OrganizationContextInterceptor`); queries filter
  through `.publication.organizationId`.
