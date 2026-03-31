import { apiFetch } from "../utils/api";

import { apiFetch } from "../utils/api";

export const getUserTransactions = async (userId) => {
  return await apiFetch(`/api/transactions/user/${userId}`);
};

export const getUserTotalSpent = async (userId) => {
  return await apiFetch(`/api/transactions/user/${userId}/total`);
};

export const getUserTransactionCount = async (userId) => {
  return await apiFetch(`/api/transactions/user/${userId}/count`);
};

export const purchaseItem = async (userId, marketplaceItemId, amount) => {
  return await apiFetch("/api/transactions", {
    method: "POST",
    body: JSON.stringify({ userId, marketplaceItemId, amount }),
  });
};
