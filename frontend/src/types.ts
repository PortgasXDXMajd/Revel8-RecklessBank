// Shared types mirroring the backend response DTOs
// (see backend: com.fastreckless.bank.web.dto.Responses).

/** A transfer as returned by the API. `at` is an ISO-8601 instant string. */
export interface Transfer {
  id: number;
  fromAccountId: number;
  toAccountId: number;
  amount: number;
  at: string;
}

/** Summary view used in the account list. */
export interface Account {
  id: number;
  owner: string;
  balance: number;
}

/** Full account view including the recent outgoing transfers (ring buffer). */
export interface AccountDetail extends Account {
  recentTransfers: Transfer[];
}

/** Result of a timed bulk operation (seeding / load testing). */
export interface PerfResult {
  label: string;
  ms: number;
  count: number;
  ok: number;
  failed: number;
  at: Date;
}

export interface CreateAccountArgs {
  owner: string;
  initialBalance: string | number;
}

export interface AdjustArgs {
  id: number;
  amount: string | number;
}

export interface TransferArgs {
  id: number;
  toAccountId: number;
  amount: string | number;
}
