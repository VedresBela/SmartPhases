import React, { useState, useMemo } from 'react';
import { Search, Edit, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import { UserProfile } from '../../types';

type SortField = 'name' | 'email' | 'credits' | 'role' | 'createdAt';
type SortOrder = 'asc' | 'desc';

export const UsersTab = ({ users, searchQuery, setSearchQuery, onViewCredits }: { 
  users: UserProfile[], 
  searchQuery: string, 
  setSearchQuery: (q: string) => void,
  onViewCredits: (u: UserProfile) => void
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

  const filteredAndSortedUsers = useMemo(() => {
    let result = users.filter(u => 
      u.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
      u.email?.toLowerCase().includes(searchQuery.toLowerCase())
    );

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
  }, [users, searchQuery, sortField, sortOrder]);

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Keresés név vagy email alapján..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>
      <div className="bg-card rounded-2xl border border-border overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th 
                className="p-4 font-medium cursor-pointer hover:bg-muted/80 transition-colors"
                onClick={() => handleSort('name')}
              >
                <div className="flex items-center">Név {renderSortIcon('name')}</div>
              </th>
              <th 
                className="p-4 font-medium cursor-pointer hover:bg-muted/80 transition-colors"
                onClick={() => handleSort('email')}
              >
                <div className="flex items-center">Email {renderSortIcon('email')}</div>
              </th>
              <th 
                className="p-4 font-medium cursor-pointer hover:bg-muted/80 transition-colors"
                onClick={() => handleSort('credits')}
              >
                <div className="flex items-center">Kreditek {renderSortIcon('credits')}</div>
              </th>
              <th 
                className="p-4 font-medium cursor-pointer hover:bg-muted/80 transition-colors"
                onClick={() => handleSort('role')}
              >
                <div className="flex items-center">Szerepkör {renderSortIcon('role')}</div>
              </th>
              <th 
                className="p-4 font-medium cursor-pointer hover:bg-muted/80 transition-colors"
                onClick={() => handleSort('createdAt')}
              >
                <div className="flex items-center">Regisztráció {renderSortIcon('createdAt')}</div>
              </th>
              <th className="p-4 font-medium text-right">Műveletek</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredAndSortedUsers.map(u => (
              <tr key={u.uid} className="hover:bg-muted/20">
                <td className="p-4">{u.name}</td>
                <td className="p-4">{u.email}</td>
                <td className="p-4 font-mono">{u.credits}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-xs ${u.role === 'admin' ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'}`}>
                    {u.role}
                  </span>
                </td>
                <td className="p-4 text-muted-foreground">
                  {u.createdAt ? (
                    (() => {
                      try {
                        const dateObj = typeof u.createdAt === 'string' ? new Date(u.createdAt) : ((u.createdAt as any).toDate ? (u.createdAt as any).toDate() : new Date(u.createdAt));
                        if (isNaN(dateObj.getTime())) return '-';
                        return format(dateObj, 'yyyy. MM. dd.');
                      } catch (e) {
                        return '-';
                      }
                    })()
                  ) : '-'}
                </td>
                <td className="p-4 text-right">
                  <Button variant="outline" size="sm" onClick={() => onViewCredits(u)}>
                    <Edit className="w-4 h-4 mr-2" /> Kreditek
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
