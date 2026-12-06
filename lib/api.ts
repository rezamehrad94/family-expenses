// Type-safe fetch helpers for client components

import type { ExpenseWithRelations } from "./types";

async function jfetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg || res.statusText);
  }
  return res.json() as Promise<T>;
}

export const api = {
  expenses: {
    list: (params?: Record<string, string>) => {
      const qs = params ? "?" + new URLSearchParams(params).toString() : "";
      return jfetch<ExpenseWithRelations[]>(`/api/expenses${qs}`);
    },
    create: (data: Partial<ExpenseWithRelations> & { amount: number; categoryId: number; memberId: number; date: string; type: string }) =>
      jfetch<ExpenseWithRelations>(`/api/expenses`, { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: Partial<ExpenseWithRelations>) =>
      jfetch<ExpenseWithRelations>(`/api/expenses/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) =>
      jfetch<{ ok: boolean }>(`/api/expenses/${id}`, { method: "DELETE" }),
  },
  family: {
    list: () => jfetch<any[]>("/api/family"),
    create: (data: { name: string; color: string; emoji: string }) =>
      jfetch<any>("/api/family", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: Partial<{ name: string; color: string; emoji: string }>) =>
      jfetch<any>(`/api/family/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => jfetch<{ ok: boolean }>(`/api/family/${id}`, { method: "DELETE" }),
  },
  categories: {
    list: () => jfetch<any[]>("/api/categories"),
    create: (data: { name: string; icon: string; color: string; budget?: number }) =>
      jfetch<any>("/api/categories", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: Partial<{ name: string; icon: string; color: string; budget?: number }>) =>
      jfetch<any>(`/api/categories/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  },
  savings: {
    list: () => jfetch<any[]>("/api/savings"),
    create: (data: { title: string; targetAmount: number; emoji: string; color: string; deadline?: string }) =>
      jfetch<any>("/api/savings", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: Partial<any>) =>
      jfetch<any>(`/api/savings/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => jfetch<{ ok: boolean }>(`/api/savings/${id}`, { method: "DELETE" }),
  },
  installments: {
    list: () => jfetch<any[]>("/api/installments"),
    create: (data: { title: string; totalAmount: number; monthlyAmount: number; monthsCount: number; startDate: string }) =>
      jfetch<any>("/api/installments", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: Partial<any>) =>
      jfetch<any>(`/api/installments/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => jfetch<{ ok: boolean }>(`/api/installments/${id}`, { method: "DELETE" }),
  },
  stats: {
    monthly: () => jfetch<any>("/api/stats"),
    current: () => jfetch<any>("/api/stats?range=current"),
  },
  backup: {
    export: () => jfetch<any>("/api/backup"),
    import: (data: any) => jfetch<{ ok: boolean }>("/api/backup", { method: "POST", body: JSON.stringify(data) }),
  },
  settings: {
    get: () => jfetch<any>("/api/settings"),
    update: (key: string, value: string) =>
      jfetch<any>("/api/settings", { method: "POST", body: JSON.stringify({ key, value }) }),
  },
};
