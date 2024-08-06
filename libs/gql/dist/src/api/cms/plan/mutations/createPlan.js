"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPlan = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const CREATE_PLAN = (0, __generated__1.gql)(`
  mutation createPlan($createPlanData: CreatePlanInput!) {
    createPlan(createPlanData: $createPlanData) {
      id,
      name,
      channel { id },
      startDate,
      endDate
    }
  }
`);
const createPlan = async (variables, options) => {
    const { token } = options;
    try {
        const { data } = await client_1.client.mutate({
            mutation: CREATE_PLAN,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        });
        if (data) {
            return data.createPlan;
        }
    }
    catch (error) {
        console.error('Error in createPlan', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.createPlan = createPlan;
//# sourceMappingURL=createPlan.js.map