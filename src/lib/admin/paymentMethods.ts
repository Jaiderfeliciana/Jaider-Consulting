// How a payment came in. Kept apart from data.ts so forms in the browser can use it too.
export type PaymentMethod = "cash" | "transfer";
export const paymentMethods: { value: PaymentMethod; label: string }[] = [
  { value: "transfer", label: "Bank transfer" },
  { value: "cash", label: "Cash" },
];
