import { cn, formatCurrency } from '../../lib/utils';

interface OrdersTableProps {
  orders: any[];
  onUpdateStatus: (id: string, status: string) => void;
}

export default function OrdersTable({ orders, onUpdateStatus }: OrdersTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[800px]">
        <thead>
          <tr className="text-muted-foreground text-xs uppercase font-bold border-b border-white/5">
            <th className="pb-4 px-4 w-20">Order ID</th>
            <th className="pb-4 px-4">Customer</th>
            <th className="pb-4 px-4">Instruments</th>
            <th className="pb-4 px-4 text-center">Amount</th>
            <th className="pb-4 px-4 text-center">Status</th>
            <th className="pb-4 px-4 text-right">Method</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {orders.map(o => (
            <tr key={o.id} className="group hover:bg-muted/10 transition-colors">
              <td className="py-4 px-4">
                <span className="text-[10px] font-bold px-2 py-1 bg-muted rounded-full">#{o.id.slice(-6)}</span>
              </td>
              <td className="py-4 px-4">
                <p className="font-bold">{o.userName}</p>
                <p className="text-xs text-muted-foreground">{o.user?.email}</p>
              </td>
              <td className="py-4 px-4">
                <p className="text-xs max-w-xs">{o.items_summary}</p>
              </td>
              <td className="py-4 px-4 text-center font-bold">
                {formatCurrency(o.totalAmount)}
              </td>
              <td className="py-4 px-4 text-center">
                <select 
                  value={o.status}
                  onChange={(e) => onUpdateStatus(o.id, e.target.value)}
                  className={cn(
                    "text-[10px] font-bold px-3 py-1.5 rounded-full uppercase outline-none bg-muted transition-colors border border-white/5",
                    o.status === 'confirmed' || o.status === 'delivered' ? "text-green-400 border-green-400/20" : 
                    o.status === 'pending' ? "text-amber-400 border-amber-400/20" : "text-blue-400 border-blue-400/20"
                  )}
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </td>
              <td className="py-4 px-4 text-right capitalize text-xs text-muted-foreground">
                {o.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
