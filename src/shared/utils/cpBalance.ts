export function extractCpBalance(payload: unknown): number | null {
  if (!payload || typeof payload !== 'object') return null;

  const root = payload as Record<string, unknown>;
  const wallet = root.wallet as Record<string, unknown> | null | undefined;
  const data = root.data as Record<string, unknown> | null | undefined;
  const balances = root.balances as Record<string, unknown> | null | undefined;
  const account = root.account as Record<string, unknown> | null | undefined;

  const candidates = [
    root.totalXp,
    root.totalCp,
    root.xp,
    root.cp,
    root.balance,
    root.cpBalance,
    root.cpPoints,
    root.tokenBalance,
    root.cpTokenBalance,
    root.availableBalance,
    wallet?.totalXp,
    wallet?.totalCp,
    wallet?.balance,
    wallet?.cpBalance,
    wallet?.tokenBalance,
    data?.totalXp,
    data?.totalCp,
    data?.balance,
    data?.cpBalance,
    data?.cpPoints,
    data?.tokenBalance,
    balances?.cp,
    balances?.token,
    account?.balance,
  ];

  for (const value of candidates) {
    const num = Number(value);
    if (Number.isFinite(num)) return num;
  }
  return null;
}
