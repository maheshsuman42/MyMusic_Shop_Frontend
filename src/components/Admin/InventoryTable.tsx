import { motion } from 'motion/react';
import { Edit2, Trash2, AlertTriangle, PackageCheck } from 'lucide-react';
import { formatCurrency, cn } from '../../lib/utils';

interface InventoryTableProps {
  products: any[];
  onEdit: (product: any) => void;
  onDelete: (id: string) => void;
}

export default function InventoryTable({ products, onEdit, onDelete }: InventoryTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[800px]">
        <thead>
          <tr className="text-muted-foreground text-xs uppercase font-bold border-b border-white/5">
            <th className="pb-4 px-4 w-20">Image</th>
            <th className="pb-4 px-4">Instrument</th>
            <th className="pb-4 px-4">Category</th>
            <th className="pb-4 px-4">Price</th>
            <th className="pb-4 px-4">Stock</th>
            <th className="pb-4 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {products.map(p => (
            <tr key={p.id} className="group hover:bg-muted/10 transition-colors">
              <td className="py-4 px-4">
                <div className="w-12 h-12 rounded-lg bg-muted overflow-hidden">
                  <img src={p.images[0]?.url || 'https://via.placeholder.com/100'} className="w-full h-full object-cover" alt={p.name} />
                </div>
              </td>
              <td className="py-4 px-4">
                <p className="font-bold">{p.name}</p>
                <p className="text-xs text-muted-foreground truncate max-w-xs">{p.description}</p>
              </td>
              <td className="py-4 px-4">
                <span className="text-[10px] font-bold px-2 py-1 bg-muted rounded-full uppercase tracking-tighter">{p.category}</span>
              </td>
              <td className="py-4 px-4 font-bold">{formatCurrency(p.price)}</td>
              <td className="py-4 px-4">
                <div className="flex flex-col gap-1.5">
                  <div className={cn(
                    "flex items-center gap-2 font-mono text-sm",
                    p.stock <= 50 ? "text-red-400" : p.stock <= 80 ? "text-amber-400" : "text-green-400"
                  )}>
                     <span className="font-bold">{p.stock}</span>
                     {p.stock <= 50 ? <AlertTriangle size={14} /> : p.stock <= 80 ? <AlertTriangle size={14} className="opacity-50" /> : <PackageCheck size={14} />}
                  </div>
                  <div className="w-24 h-1 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min((p.stock / 100) * 100, 100)}%` }}
                      className={cn(
                        "h-full rounded-full",
                        p.stock <= 50 ? "bg-red-500" : p.stock <= 80 ? "bg-amber-500" : "bg-green-500"
                      )} 
                    />
                  </div>
                  <span className={cn(
                    "text-[8px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded w-fit",
                    p.stock === 0 ? "bg-red-500/20 text-red-500" : 
                    p.stock <= 50 ? "bg-red-500/10 text-red-500" : 
                    p.stock <= 80 ? "bg-amber-500/10 text-amber-500" : "bg-green-500/10 text-green-500"
                  )}>
                    {p.stock === 0 ? 'Out of Stock' : p.stock <= 50 ? 'Critical' : p.stock <= 80 ? 'Low' : 'Healthy'}
                  </span>
                </div>
              </td>
              <td className="py-4 px-4 text-right">
                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => onEdit(p)}
                    className="p-2 hover:bg-muted rounded-lg text-muted-foreground hover:text-white"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={() => onDelete(p.id)}
                    className="p-2 hover:bg-muted rounded-lg text-red-500 hover:bg-red-500/10"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
