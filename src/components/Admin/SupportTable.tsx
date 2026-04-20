import { Trash2 } from 'lucide-react';
import { cn } from '../../lib/utils';

interface SupportTableProps {
  tickets: any[];
  onUpdateStatus: (id: string, status: string) => void;
  onDelete: (id: string) => void;
}

export default function SupportTable({ tickets, onUpdateStatus, onDelete }: SupportTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[800px]">
        <thead>
          <tr className="text-muted-foreground text-xs uppercase font-bold border-b border-white/5">
            <th className="pb-4 px-4">Subject</th>
            <th className="pb-4 px-4">Customer</th>
            <th className="pb-4 px-4">Message</th>
            <th className="pb-4 px-4 text-center">Status</th>
            <th className="pb-4 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {tickets.map(t => (
            <tr key={t.id} className="group hover:bg-muted/10 transition-colors">
              <td className="py-4 px-4">
                <p className="font-bold">{t.subject}</p>
                <p className="text-[10px] text-muted-foreground">{new Date(t.createdAt).toLocaleString()}</p>
              </td>
              <td className="py-4 px-4">
                <p className="text-sm">{t.name}</p>
                <p className="text-xs text-muted-foreground">{t.email}</p>
              </td>
              <td className="py-4 px-4">
                <p className="text-sm max-w-sm line-clamp-2 italic text-muted-foreground">"{t.message}"</p>
              </td>
              <td className="py-4 px-4 text-center">
                <select 
                  value={t.status}
                  onChange={(e) => onUpdateStatus(t.id, e.target.value)}
                  className={cn(
                    "text-[10px] font-bold px-3 py-1.5 rounded-full uppercase outline-none bg-muted transition-colors border border-white/5",
                    t.status === 'open' ? "text-primary border-primary/20" : "text-green-400 border-green-400/20"
                  )}
                >
                  <option value="open">Open</option>
                  <option value="closed">Closed</option>
                </select>
              </td>
              <td className="py-4 px-4 text-right">
                <button 
                  onClick={() => onDelete(t.id)}
                  className="p-2 opacity-0 group-hover:opacity-100 hover:bg-red-500/10 text-red-500 rounded-lg transition-all"
                >
                  <Trash2 size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {tickets.length === 0 && (
        <div className="text-center py-20 opacity-50">No support tickets found.</div>
      )}
    </div>
  );
}
