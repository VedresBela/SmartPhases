import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { BrandKit, UserProfile } from '../../types';

export const BrandProfilesTab = ({ allBrandKits, users, onEdit }: { 
  allBrandKits: (BrandKit & { userId: string, userEmail: string })[], 
  users: UserProfile[],
  onEdit: (kit: any) => void
}) => {
  const [userFilter, setUserFilter] = useState<string>('all');

  const filteredKits = userFilter === 'all' 
    ? allBrandKits 
    : allBrandKits.filter(kit => kit.userId === userFilter);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Select
          value={userFilter}
          onValueChange={(val) => setUserFilter(val)}
        >
          <SelectTrigger className="w-[200px] px-4 py-2 rounded-lg border border-border bg-card text-sm font-bold h-11">
            <SelectValue placeholder="Minden felhasználó" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Minden felhasználó</SelectItem>
            {users.map(user => (
              <SelectItem key={user.uid} value={user.uid}>{user.email}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="bg-card rounded-2xl border border-border overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="p-4 font-medium">Név</th>
              <th className="p-4 font-medium">Felhasználó</th>
              <th className="p-4 font-medium">Hangnem</th>
              <th className="p-4 font-medium">Műveletek</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredKits.map(kit => (
              <tr key={kit.id} className="hover:bg-muted/20">
                <td className="p-4">{kit.name}</td>
                <td className="p-4">{kit.userEmail}</td>
                <td className="p-4">{kit.tone}</td>
                <td className="p-4">
                  <Button variant="outline" size="sm" onClick={() => onEdit(kit)}>Szerkesztés</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
