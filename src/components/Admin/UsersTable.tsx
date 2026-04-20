import { cn } from '../../lib/utils';

interface UsersTableProps {
  users: any[];
  currentUser: any;
  onUpdateRole: (id: string, role: string) => void;
}

export default function UsersTable({ users, currentUser, onUpdateRole }: UsersTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[800px]">
        <thead>
          <tr className="text-muted-foreground text-xs uppercase font-bold border-b border-white/5">
            <th className="pb-4 px-4">User</th>
            <th className="pb-4 px-4">Email</th>
            <th className="pb-4 px-4">Joined At</th>
            <th className="pb-4 px-4 text-right">Role</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {users.map(u => (
            <tr key={u.id} className="group hover:bg-muted/10 transition-colors">
              <td className="py-4 px-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center font-bold text-black text-xs">
                    {u.name[0]}
                  </div>
                  <span className="font-bold">{u.name}</span>
                </div>
              </td>
              <td className="py-4 px-4 text-muted-foreground">{u.email}</td>
              <td className="py-4 px-4 text-xs font-mono">
                {new Date(u.createdAt).toLocaleDateString()}
              </td>
              <td className="py-4 px-4 text-right">
                <select 
                  value={u.role}
                  onChange={(e) => onUpdateRole(u.id, e.target.value)}
                  disabled={currentUser?.id === u.id}
                  className={cn(
                    "text-[10px] font-bold px-3 py-1.5 rounded-full uppercase outline-none bg-muted transition-colors border border-white/5",
                    u.role === 'admin' ? "text-primary border-primary/20" : "text-muted-foreground border-white/10 hover:border-white/20"
                  )}
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
