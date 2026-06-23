import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { Account, AccountDetail, CreateAccountArgs, AdjustArgs, TransferArgs } from '../types';

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  tagTypes: ['Account'],
  endpoints: (builder) => ({
    listAccounts: builder.query<Account[], void>({
      query: () => '/accounts',
      providesTags: (result) =>
        result
          ? [
              ...result.map((a) => ({ type: 'Account' as const, id: a.id })),
              { type: 'Account' as const, id: 'LIST' },
            ]
          : [{ type: 'Account' as const, id: 'LIST' }],
    }),
    getAccount: builder.query<AccountDetail, number>({
      query: (id) => `/accounts/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'Account', id }],
    }),
    createAccount: builder.mutation<AccountDetail, CreateAccountArgs>({
      query: (body) => ({ url: '/accounts', method: 'POST', body }),
      invalidatesTags: [{ type: 'Account', id: 'LIST' }],
    }),
    deposit: builder.mutation<AccountDetail, AdjustArgs>({
      query: ({ id, amount }) => ({ url: `/accounts/${id}/deposit`, method: 'POST', body: { amount } }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'Account', id },
        { type: 'Account', id: 'LIST' },
      ],
    }),
    withdraw: builder.mutation<AccountDetail, AdjustArgs>({
      query: ({ id, amount }) => ({ url: `/accounts/${id}/withdraw`, method: 'POST', body: { amount } }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'Account', id },
        { type: 'Account', id: 'LIST' },
      ],
    }),
    transfer: builder.mutation<AccountDetail, TransferArgs>({
      query: ({ id, toAccountId, amount }) => ({
        url: `/accounts/${id}/transfer`,
        method: 'POST',
        body: { toAccountId, amount },
      }),
      invalidatesTags: (_r, _e, { id, toAccountId }) => [
        { type: 'Account', id },
        { type: 'Account', id: toAccountId },
        { type: 'Account', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useListAccountsQuery,
  useGetAccountQuery,
  useCreateAccountMutation,
  useDepositMutation,
  useWithdrawMutation,
  useTransferMutation,
} = apiSlice;
