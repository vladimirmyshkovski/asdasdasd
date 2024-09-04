/*
import { GraphQLError } from 'graphql';
import { gql } from '../../../../__generated__';
import { client } from '../../../client';
import { FetchPolicy } from '@apollo/client/core';

const GET_CURRENCIES = gql(`
  query getCurrencies($getCurrenciesData: GetCurrenciesInput!) {
      getCurrencies(getCurrenciesData: $getCurrenciesData {
        id,
        name,
        symbol
      }
    }
`);

export const getCurrencies = async (
  variables: { offset: number; limit: number },
  options: { token: string; fetchPolicy?: FetchPolicy }
) => {
  const { token, fetchPolicy } = options;
  try {
    const { data, loading, error } = await client.query({
      query: GET_CURRENCIES,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`
        }
      },
      fetchPolicy
    });
    if (data) {
      return data.getCurrencies;
    }
  } catch (error) {
    console.error('Error in getCurrencies', error);
    let message = 'error';
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
*/
