import type { OrderStatus } from "@/lib/types";

const look: Record<OrderStatus, string> = { new: "bg-petal", confirmed: "bg-[#ead9cc]", shipped: "bg-wine text-white", delivered: "bg-cherry text-white", cancelled: "bg-white line-through ring-1 ring-cherry/40" };
export const Status = ({ status }: { status: OrderStatus }) => <span className={`inline-block rounded-full px-3 py-1 text-sm font-semibold capitalize ${look[status]}`}>{status}</span>;
