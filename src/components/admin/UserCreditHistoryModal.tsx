import React, { useState, useMemo } from 'react';
import { X, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Transaction, UserProfile } from '../../types';
import { format } from 'date-fns';

interface UserCreditHistoryModalProps {
  user: UserProfile;
  transactions: Transaction[];
  onClose: () => void;
}

type SortField = 'createdAt' | 'type' | 'amount' | 'description';
type SortOrder = 'asc' | 'desc';

export const UserCreditHistoryModal: React.FC<UserCreditHistoryModalProps> = ({ user, transactions, onClose }) => {
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  
  const [filterType, setFilterType] = useState<string>('all');
  const [filterDescription, setFilterDescription] = useState<string>('');

  const userTransactions = useMemo(() => {
    return transactions.filter(t => t.userId === user.uid);
  }, [transactions, user.uid]);

  const filteredAndSortedTransactions = useMemo(() => {
    let result = [...userTransactions];

    // Filter
    if (filterType !== 'all') {
      result = result.filter(t => t.type === filterType);
    }
    if (filterDescription) {
      result = result.filter(t => t.description.toLowerCase().includes(filterDescription.toLowerCase()));
    }

    // Sort
    result.sort((a, b) => {
      let aValue: any = a[sortField];
      let bValue: any = b[sortField];

      if (sortField === 'createdAt') {
        aValue = a.createdAt ? (typeof a.createdAt === 'string' ? new Date(a.createdAt).getTime() : (a.createdAt as any).toDate ? (a.createdAt as any).toDate().getTime() : new Date(a.createdAt).getTime()) : 0;
        bValue = b.createdAt ? (typeof b.createdAt === 'string' ? new Date(b.createdAt).getTime() : (b.createdAt as any).toDate ? (b.createdAt as any).toDate().getTime() : new Date(b.createdAt).getTime()) : 0;
      }

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [userTransactions, filterType, filterDescription, sortField, sortOrder]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown className="w-3 h-3 ml-1 opacity-50" />;
    return sortOrder === 'asc' ? <ArrowUp className="w-3 h-3 ml-1" /> : <ArrowDown className="w-3 h-3 ml-1" />;
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'purchase': return 'Vásárlás';
      case 'usage': return 'Felhasználás';
      case 'bonus': return 'Bónusz';
      case 'refund': return 'Visszatérítés';
      default: return type;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'purchase': return 'text-green-500 bg-green-500/10';
      case 'bonus': return 'text-[#60A5FA] bg-[#60A5FA]/10';
      case 'refund': return 'text-purple-500 bg-purple-500/10';
      case 'usage': return 'text-red-500 bg-red-500/10';
      default: return 'text-slate-500 bg-slate-500/10';
    }
  };

  return (
    <div className="fixed inset-0 bg-[#0F2E48]/50 flex items-center justify-center p-4 z-50">
      <div className="bg-card p-6 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-xl border border-border">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-bold">{user.name} - Kredit Előzmények</h2>
            <p className="text-sm text-muted-foreground">Aktuális egyenleg: <span className="font-mono font-bold text-primary">{user.credits}</span></p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex gap-4 mb-4">
          <Select
            value={filterType}
            onValueChange={(val) => setFilterType(val)}
          >
            <SelectTrigger className="glass-select w-44 font-bold border-none bg-muted/50 rounded-xl h-11">
              <SelectValue placeholder="Minden típus" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Minden típus</SelectItem>
              <SelectItem value="purchase">Vásárlás</SelectItem>
              <SelectItem value="usage">Felhasználás</SelectItem>
              <SelectItem value="bonus">Bónusz</SelectItem>
              <SelectItem value="refund">Visszatérítés</SelectItem>
            </SelectContent>
          </Select>
          <input 
            type="text"
            placeholder="Szűrés leírás alapján..."
            value={filterDescription}
            onChange={(e) => setFilterDescription(e.target.value)}
            className="glass-input flex-1"
          />
        </div>

        <div className="flex-1 overflow-auto border border-border rounded-xl">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50 sticky top-0 z-10">
              <tr>
                <th 
                  className="p-4 font-medium cursor-pointer hover:bg-muted/80 transition-colors"
                  onClick={() => handleSort('createdAt')}
                >
                  <div className="flex items-center">Dátum {renderSortIcon('createdAt')}</div>
                </th>
                <th 
                  className="p-4 font-medium cursor-pointer hover:bg-muted/80 transition-colors"
                  onClick={() => handleSort('type')}
                >
                  <div className="flex items-center">Típus {renderSortIcon('type')}</div>
                </th>
                <th 
                  className="p-4 font-medium cursor-pointer hover:bg-muted/80 transition-colors"
                  onClick={() => handleSort('amount')}
                >
                  <div className="flex items-center">Összeg {renderSortIcon('amount')}</div>
                </th>
                <th 
                  className="p-4 font-medium cursor-pointer hover:bg-muted/80 transition-colors"
                  onClick={() => handleSort('description')}
                >
                  <div className="flex items-center">Leírás {renderSortIcon('description')}</div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredAndSortedTransactions.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-muted-foreground">
                    Nincs megjeleníthető tranzakció.
                  </td>
                </tr>
              ) : (
                filteredAndSortedTransactions.map(t => (
                  <tr key={t.id} className="hover:bg-muted/20">
                    <td className="p-4 text-muted-foreground whitespace-nowrap">
                      {t.createdAt ? (
                        (() => {
                          try {
                            const dateObj = typeof t.createdAt === 'string' ? new Date(t.createdAt) : ((t.createdAt as any).toDate ? (t.createdAt as any).toDate() : new Date(t.createdAt));
                            if (isNaN(dateObj.getTime())) return '-';
                            return format(dateObj, 'yyyy. MM. dd. HH:mm');
                          } catch (e) {
                            return '-';
                          }
                        })()
                      ) : '-'}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${getTypeColor(t.type)}`}>
                        {getTypeLabel(t.type)}
                      </span>
                    </td>
                    <td className="p-4 font-mono font-medium">
                      <span className={t.amount > 0 ? 'text-green-500' : 'text-red-500'}>
                        {t.amount > 0 ? '+' : ''}{t.amount}
                      </span>
                    </td>
                    <td className="p-4">{t.description}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
