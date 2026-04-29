import { CreditCard, PenTool, Zap, Globe, Facebook, Award, Star, Trophy, Target, Crown } from 'lucide-react';

export interface Badge {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: any;
  color: string;
  bg: string;
  req: number;
}

export const BADGES: Badge[] = [
  // 1. Kreditvásárlás (10)
  { id: 'cp_1', name: 'Első Kredit', description: 'Vásároltál kreditet először.', category: 'Kreditvásárlás', icon: CreditCard, color: 'text-primary', bg: 'bg-primary/10', req: 1 },
  { id: 'cp_2', name: 'Támogató', description: 'Vásároltál 2 alkalommal kreditet.', category: 'Kreditvásárlás', icon: CreditCard, color: 'text-primary', bg: 'bg-primary/10', req: 2 },
  { id: 'cp_3', name: 'Befektető', description: 'Vásároltál 5 alkalommal kreditet.', category: 'Kreditvásárlás', icon: CreditCard, color: 'text-primary', bg: 'bg-primary/10', req: 5 },
  { id: 'cp_4', name: 'Profi Vásárló', description: 'Vásároltál 10 alkalommal kreditet.', category: 'Kreditvásárlás', icon: CreditCard, color: 'text-primary', bg: 'bg-primary/10', req: 10 },
  { id: 'cp_5', name: 'Profi+ Arany', description: 'Vásároltál 20 alkalommal kreditet.', category: 'Kreditvásárlás', icon: CreditCard, color: 'text-primary', bg: 'bg-primary/10', req: 20 },
  { id: 'cp_6', name: 'VIP', description: 'Vásároltál 50 alkalommal kreditet.', category: 'Kreditvásárlás', icon: Crown, color: 'text-primary', bg: 'bg-primary/10', req: 50 },
  { id: 'cp_7', name: 'Gyémánt Tag', description: 'Vásároltál 100 alkalommal kreditet.', category: 'Kreditvásárlás', icon: Crown, color: 'text-primary', bg: 'bg-primary/10', req: 100 },
  { id: 'cp_8', name: 'Elkötelezett', description: 'Legalább 3 hónapja vásárolsz kreditet.', category: 'Kreditvásárlás', icon: Star, color: 'text-primary', bg: 'bg-primary/10', req: 3 },
  { id: 'cp_9', name: 'Fél Év', description: 'Legalább 6 hónapja vásárolsz kreditet.', category: 'Kreditvásárlás', icon: Star, color: 'text-primary', bg: 'bg-primary/10', req: 6 },
  { id: 'cp_10', name: 'Éves Támogató', description: 'Legalább 12 hónapja vásárolsz kreditet.', category: 'Kreditvásárlás', icon: Trophy, color: 'text-primary', bg: 'bg-primary/10', req: 12 },

  // 2. Posztgenerálás (10)
  { id: 'pg_1', name: 'Első Cikk', description: 'Generáltad az első posztodat.', category: 'Posztgenerálás', icon: PenTool, color: 'text-primary', bg: 'bg-primary/10', req: 1 },
  { id: 'pg_2', name: 'Kezdő Szerző', description: 'Generáltál 5 posztot.', category: 'Posztgenerálás', icon: PenTool, color: 'text-primary', bg: 'bg-primary/10', req: 5 },
  { id: 'pg_3', name: 'Gyakorlott Író', description: 'Generáltál 10 posztot.', category: 'Posztgenerálás', icon: PenTool, color: 'text-primary', bg: 'bg-primary/10', req: 10 },
  { id: 'pg_4', name: 'Tartalomgyáros', description: 'Generáltál 25 posztot.', category: 'Posztgenerálás', icon: PenTool, color: 'text-primary', bg: 'bg-primary/10', req: 25 },
  { id: 'pg_5', name: 'Blogmester', description: 'Generáltál 50 posztot.', category: 'Posztgenerálás', icon: PenTool, color: 'text-primary', bg: 'bg-primary/10', req: 50 },
  { id: 'pg_6', name: 'Szövegíró Profi', description: 'Generáltál 100 posztot.', category: 'Posztgenerálás', icon: PenTool, color: 'text-primary', bg: 'bg-primary/10', req: 100 },
  { id: 'pg_7', name: 'Tartalom Király', description: 'Generáltál 250 posztot.', category: 'Posztgenerálás', icon: Crown, color: 'text-primary', bg: 'bg-primary/10', req: 250 },
  { id: 'pg_8', name: 'Média Császár', description: 'Generáltál 500 posztot.', category: 'Posztgenerálás', icon: Crown, color: 'text-primary', bg: 'bg-primary/10', req: 500 },
  { id: 'pg_9', name: 'Éves Blogger', description: 'Generáltál 1000 posztot.', category: 'Posztgenerálás', icon: Trophy, color: 'text-primary', bg: 'bg-primary/10', req: 1000 },
  { id: 'pg_10', name: 'AI Suttogó', description: 'Generáltál 2000 posztot.', category: 'Posztgenerálás', icon: Trophy, color: 'text-primary', bg: 'bg-primary/10', req: 2000 },

  // 3. Kreditfelhasználás (10)
  { id: 'cu_1', name: 'Költekező', description: 'Elköltöttél 10 kreditet.', category: 'Kreditfelhasználás', icon: Zap, color: 'text-primary', bg: 'bg-primary/10', req: 10 },
  { id: 'cu_2', name: 'Tudatos Felhasználó', description: 'Elköltöttél 50 kreditet.', category: 'Kreditfelhasználás', icon: Zap, color: 'text-primary', bg: 'bg-primary/10', req: 50 },
  { id: 'cu_3', name: 'Nagyfogyasztó', description: 'Elköltöttél 100 kreditet.', category: 'Kreditfelhasználás', icon: Zap, color: 'text-primary', bg: 'bg-primary/10', req: 100 },
  { id: 'cu_4', name: 'Automatizáló', description: 'Elköltöttél 250 kreditet.', category: 'Kreditfelhasználás', icon: Zap, color: 'text-primary', bg: 'bg-primary/10', req: 250 },
  { id: 'cu_5', name: 'Kredit Mágus', description: 'Elköltöttél 500 kreditet.', category: 'Kreditfelhasználás', icon: Zap, color: 'text-primary', bg: 'bg-primary/10', req: 500 },
  { id: 'cu_6', name: 'Kredit Báró', description: 'Elköltöttél 1000 kreditet.', category: 'Kreditfelhasználás', icon: Zap, color: 'text-primary', bg: 'bg-primary/10', req: 1000 },
  { id: 'cu_7', name: 'Kredit Király', description: 'Elköltöttél 2500 kreditet.', category: 'Kreditfelhasználás', icon: Crown, color: 'text-primary', bg: 'bg-primary/10', req: 2500 },
  { id: 'cu_8', name: 'Kredit Császár', description: 'Elköltöttél 5000 kreditet.', category: 'Kreditfelhasználás', icon: Crown, color: 'text-primary', bg: 'bg-primary/10', req: 5000 },
  { id: 'cu_9', name: 'Kredit Isten', description: 'Elköltöttél 10000 kreditet.', category: 'Kreditfelhasználás', icon: Trophy, color: 'text-primary', bg: 'bg-primary/10', req: 10000 },
  { id: 'cu_10', name: 'Kredit Nihilista', description: 'Elköltöttél 20000 kreditet.', category: 'Kreditfelhasználás', icon: Trophy, color: 'text-primary', bg: 'bg-primary/10', req: 20000 },

  // 4. WordPress (10)
  { id: 'wp_1', name: 'WP Kezdő', description: 'Generáltál 1 WordPress cikket.', category: 'WordPress', icon: Globe, color: 'text-primary', bg: 'bg-primary/10', req: 1 },
  { id: 'wp_2', name: 'WP Felfedező', description: 'Generáltál 5 WordPress cikket.', category: 'WordPress', icon: Globe, color: 'text-primary', bg: 'bg-primary/10', req: 5 },
  { id: 'wp_3', name: 'WP Író', description: 'Generáltál 10 WordPress cikket.', category: 'WordPress', icon: Globe, color: 'text-primary', bg: 'bg-primary/10', req: 10 },
  { id: 'wp_4', name: 'WP Szerző', description: 'Generáltál 25 WordPress cikket.', category: 'WordPress', icon: Globe, color: 'text-primary', bg: 'bg-primary/10', req: 25 },
  { id: 'wp_5', name: 'WP Szakértő', description: 'Generáltál 50 WordPress cikket.', category: 'WordPress', icon: Globe, color: 'text-primary', bg: 'bg-primary/10', req: 50 },
  { id: 'wp_6', name: 'WP Mester', description: 'Generáltál 100 WordPress cikket.', category: 'WordPress', icon: Globe, color: 'text-primary', bg: 'bg-primary/10', req: 100 },
  { id: 'wp_7', name: 'WP Automatizáló', description: 'Generáltál 250 WordPress cikket.', category: 'WordPress', icon: Crown, color: 'text-primary', bg: 'bg-primary/10', req: 250 },
  { id: 'wp_8', name: 'WP Guru', description: 'Generáltál 500 WordPress cikket.', category: 'WordPress', icon: Crown, color: 'text-primary', bg: 'bg-primary/10', req: 500 },
  { id: 'wp_9', name: 'WP Legenda', description: 'Generáltál 1000 WordPress cikket.', category: 'WordPress', icon: Trophy, color: 'text-primary', bg: 'bg-primary/10', req: 1000 },
  { id: 'wp_10', name: 'WP Isten', description: 'Generáltál 2000 WordPress cikket.', category: 'WordPress', icon: Trophy, color: 'text-primary', bg: 'bg-primary/10', req: 2000 },

  // 5. Facebook (10)
  { id: 'fb_1', name: 'FB Kezdő', description: 'Generáltál 1 Facebook posztot.', category: 'Facebook', icon: Facebook, color: 'text-primary', bg: 'bg-primary/10', req: 1 },
  { id: 'fb_2', name: 'FB Posztoló', description: 'Generáltál 5 Facebook posztot.', category: 'Facebook', icon: Facebook, color: 'text-primary', bg: 'bg-primary/10', req: 5 },
  { id: 'fb_3', name: 'FB Aktív', description: 'Generáltál 10 Facebook posztot.', category: 'Facebook', icon: Facebook, color: 'text-primary', bg: 'bg-primary/10', req: 10 },
  { id: 'fb_4', name: 'FB Rajongó', description: 'Generáltál 25 Facebook posztot.', category: 'Facebook', icon: Facebook, color: 'text-primary', bg: 'bg-primary/10', req: 25 },
  { id: 'fb_5', name: 'FB Szakértő', description: 'Generáltál 50 Facebook posztot.', category: 'Facebook', icon: Facebook, color: 'text-primary', bg: 'bg-primary/10', req: 50 },
  { id: 'fb_6', name: 'FB Mester', description: 'Generáltál 100 Facebook posztot.', category: 'Facebook', icon: Facebook, color: 'text-primary', bg: 'bg-primary/10', req: 100 },
  { id: 'fb_7', name: 'FB Viral', description: 'Generáltál 250 Facebook posztot.', category: 'Facebook', icon: Crown, color: 'text-primary', bg: 'bg-primary/10', req: 250 },
  { id: 'fb_8', name: 'FB Influencer', description: 'Generáltál 500 Facebook posztot.', category: 'Facebook', icon: Crown, color: 'text-primary', bg: 'bg-primary/10', req: 500 },
  { id: 'fb_9', name: 'FB Legenda', description: 'Generáltál 1000 Facebook posztot.', category: 'Facebook', icon: Trophy, color: 'text-primary', bg: 'bg-primary/10', req: 1000 },
  { id: 'fb_10', name: 'FB Isten', description: 'Generáltál 2000 Facebook posztot.', category: 'Facebook', icon: Trophy, color: 'text-primary', bg: 'bg-primary/10', req: 2000 },


  // 6. Kombinált/Speciális (50)
  ...Array.from({ length: 50 }).map((_, i) => {
    const num = i + 1;
    let name = '';
    let desc = '';
    let req = num;
    
    if (num <= 10) {
      name = `Streak ${num} Napos`;
      desc = `Generáltál posztot ${num} egymást követő napon.`;
    } else if (num <= 20) {
      name = `Multi-Platform ${num - 10}`;
      desc = `Generáltál posztot legalább ${num - 10} különböző platformra.`;
    } else if (num <= 30) {
      name = `Kampány Mester ${num - 20}`;
      desc = `Létrehoztál ${num - 20} teljes kampányt.`;
    } else if (num <= 40) {
      name = `Éjszakai Bagoly ${num - 30}`;
      desc = `Generáltál ${num - 30} posztot éjfél és hajnal 4 között.`;
    } else {
      name = `Aktivitás ${num - 40}`;
      desc = `Elértél ${(num - 40) * 100} összesített aktivitási pontot.`;
    }

    if (num === 14) {
      name = 'Streak 2 Heti';
      desc = 'Generáltál posztot 14 egymást követő napon.';
      req = 14;
    }
    if (num === 50) {
      name = 'Ultimate Blogger';
      desc = 'A legmagasabb szintű kombinált teljesítmény.';
      req = 50;
    }

    return {
      id: `comb_${num}`,
      name,
      description: desc,
      category: 'Kombinált/Speciális',
      icon: Award,
      color: 'text-purple-500',
      bg: 'bg-purple-500/10',
      req
    };
  })
];
