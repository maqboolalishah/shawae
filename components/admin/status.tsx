import type { OrderStatus } from "@/lib/types";

const look: Record<OrderStatus, string> = { new: "bg-mist", confirmed: "bg-[#ead9cc]", shipped: "bg-night text-white", delivered: "bg-ink text-white", cancelled: "bg-white line-through ring-1 ring-ink/40" };
export const Status = ({ status }: { status: OrderStatus }) => <span className={`inline-block rounded-full px-3 py-1 text-sm font-semibold capitalize ${look[status]}`}>{status}</span>;
