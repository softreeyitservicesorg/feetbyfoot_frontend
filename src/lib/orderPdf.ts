import { PaymentStatus } from "@/domain/shared/types/order.type";

/**
 * Invoice download rules:
 * - Paid / refunded orders: always.
 * - COD orders: once confirmed (the parcel needs its invoice before cash is collected).
 */
export function canDownloadOrderInvoicePdf(order: {
  paymentStatus: PaymentStatus;
  paymentMethod?: string;
  orderStatus?: string;
}): boolean {
  if (
    [
      PaymentStatus.PAID,
      PaymentStatus.REFUNDED,
      PaymentStatus.PARTIALLY_REFUNDED,
    ].includes(order.paymentStatus)
  ) {
    return true;
  }
  const isCod = String(order.paymentMethod || "").toUpperCase() === "COD";
  const okStatus = ["CONFIRMED", "PACKED", "SHIPPED", "DELIVERED"].includes(
    String(order.orderStatus || "").toUpperCase()
  );
  return isCod && okStatus;
}
