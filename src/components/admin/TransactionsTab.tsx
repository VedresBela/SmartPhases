import React, { useState, useMemo } from 'react';
import { Search, PlusCircle, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Transaction, UserProfile } from '../../types';

type SortField = 'createdAt' | 'userEmail' | 'type' | 'amount' | 'description';
type SortOrder = 'asc' | 'desc';

export const TransactionsTab = ({ transactions, users, searchQuery, setSearchQuery, transactionUserFilter, setTransactionUserFilter, transactionTypeFilter, setTransactionTypeFilter, transactionDescriptionFilter, setTransactionDescriptionFilter, onAddTransaction }: {
  transactions: Transaction[],
  users: UserProfile[],
  searchQuery: string,
  setSearchQuery: (q: string) => void,
  transactionUserFilter: string,
  setTransactionUserFilter: (u: string) => void,
  transactionTypeFilter: string,
  setTransactionTypeFilter: (t: string) => void,
  transactionDescriptionFilter: string,
  setTransactionDescriptionFilter: (d: string) => void,
  onAddTransaction: () => void
}) => {
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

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

  const filteredAndSortedTransactions = useMemo(() => {
    let result = transactions.filter(t => {
      const matchesSearch = t.userEmail?.toLowerCase().includes(searchQuery.toLowerCase()) || t.description?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = transactionTypeFilter === 'all' || 
                          t.type === transactionTypeFilter || 
                          (transactionTypeFilter === 'usage' && t.amount < 0);
      const matchesUser = transactionUserFilter === 'all' || t.userId === transactionUserFilter;
      const matchesDescription = !transactionDescriptionFilter || t.description?.toLowerCase().includes(transactionDescriptionFilter.toLowerCase());
      return matchesSearch && matchesType && matchesUser && matchesDescription;
    });

    result.sort((a, b) => {
      let aValue: any = a[sortField];
      let bValue: any = b[sortField];

      if (sortField === 'createdAt') {
        aValue = a.createdAt ? (typeof a.createdAt === 'string' ? new Date(a.createdAt).getTime() : (a.createdAt as any).toDate ? (a.createdAt as any).toDate().getTime() : new Date(a.createdAt).getTime()) : 0;
        bValue = b.createdAt ? (typeof b.createdAt === 'string' ? new Date(b.createdAt).getTime() : (b.createdAt as any).toDate ? (b.createdAt as any).toDate().getTime() : new Date(b.createdAt).getTime()) : 0;
      }

      if (typeof aValue === 'string') aValue = aValue.toLowerCase();
      if (typeof bValue === 'string') bValue = bValue.toLowerCase();

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [transactions, searchQuery, transactionTypeFilter, transactionUserFilter, transactionDescriptionFilter, sortField, sortOrder]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card p-4 rounded-2xl border border-border">
          <h4 className="text-sm text-muted-foreground">Összes vásárlás / jóváírás</h4>
          <p className="text-2xl font-bold">{transactions.filter(t => t.amount > 0).reduce((acc, t) => acc + Math.abs(t.amount), 0)} kredit</p>
        </div>
        <div className="bg-card p-4 rounded-2xl border border-border">
          <h4 className="text-sm text-muted-foreground">Összes felhasználás</h4>
          <p className="text-2xl font-bold">{transactions.filter(t => t.amount < 0).reduce((acc, t) => acc + Math.abs(t.amount), 0)} kredit</p>
        </div>
        <div className="bg-card p-4 rounded-2xl border border-border">
          <h4 className="text-sm text-muted-foreground">Aktív egyenleg</h4>
          <p className="text-2xl font-bold">{users.reduce((acc, u) => acc + (u.credits || 0), 0)} kredit</p>
        </div>
      </div>

      <div className="flex flex-wrap justify-between items-center mb-4 gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Keresés email vagy leírás alapján..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Szűrés csak leírás alapján..." 
            value={transactionDescriptionFilter}
            onChange={(e) => setTransactionDescriptionFilter(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select
          value={transactionUserFilter}
          onValueChange={(val) => setTransactionUserFilter(val)}
        >
          <SelectTrigger className="w-full max-w-[200px]">
            <SelectValue placeholder="Minden felhasználó" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Minden felhasználó</SelectItem>
            {users.map((u) => (
              <SelectItem key={u.uid} value={u.uid}>
                {u.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={transactionTypeFilter}
          onValueChange={(val) => setTransactionTypeFilter(val)}
        >
          <SelectTrigger className="w-full max-w-[180px]">
            <SelectValue placeholder="Minden típus" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Minden típus</SelectItem>
            <SelectItem value="purchase">Vásárlás</SelectItem>
            <SelectItem value="bonus">Bónusz</SelectItem>
            <SelectItem value="refund">Visszatérítés</SelectItem>
            <SelectItem value="usage">Minden felhasználás</SelectItem>
            <SelectItem value="generation">Szöveggenerálás</SelectItem>
            <SelectItem value="image_generation">Képgenerálás</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={onAddTransaction}>
          <PlusCircle className="w-4 h-4 mr-2" /> Új tranzakció
        </Button>
      </div>
      <div className="bg-card rounded-2xl border border-border overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th 
                className="p-4 font-medium cursor-pointer hover:bg-muted/80 transition-colors"
                onClick={() => handleSort('createdAt')}
              >
                <div className="flex items-center">Dátum {renderSortIcon('createdAt')}</div>
              </th>
              <th 
                className="p-4 font-medium cursor-pointer hover:bg-muted/80 transition-colors"
                onClick={() => handleSort('userEmail')}
              >
                <div className="flex items-center">Felhasználó {renderSortIcon('userEmail')}</div>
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
            {filteredAndSortedTransactions.map(t => (
              <tr key={t.id} className="hover:bg-muted/20">
                <td className="p-4 text-muted-foreground">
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
                <td className="p-4">{t.userEmail || t.userId}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-xs ${t.amount > 0 ? 'bg-green-500/20 text-green-600' : 'bg-destructive/20 text-destructive'}`}>
                    {t.type === 'purchase' ? 'Vásárlás' : t.type === 'bonus' ? 'Bónusz' : t.type === 'refund' ? 'Visszatérítés' : t.type === 'generation' ? 'Szöveggenerálás' : t.type === 'image_generation' ? 'Képgenerálás' : 'Felhasználás'}
                  </span>
                </td>
                <td className={`p-4 font-mono font-bold ${t.amount > 0 ? 'text-green-500' : 'text-destructive'}`}>
                  {t.amount > 0 ? '+' : '-'}{Math.abs(t.amount)}
                </td>
                <td className="p-4">{t.description}</td>
              </tr>
            ))}
            {filteredAndSortedTransactions.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-muted-foreground">Nincsenek tranzakciók.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
