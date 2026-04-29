import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area, Legend
} from 'recharts';
import { 
  Users, CreditCard, TrendingUp, AlertCircle, Activity, 
  Download, Zap, BarChart3, ArrowUpRight, ArrowDownRight, CheckCircle2, XCircle, LayoutGrid
} from 'lucide-react';
import { format, subDays, isAfter, parseISO } from 'date-fns';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { hu } from 'date-fns/locale';
import { UserProfile, Transaction, GeneratedContent } from '../../types';
import { PLATFORM_CONFIGS } from '../../constants';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8b5cf6', '#ec4899', '#14b8a6'];

// Get all valid post type labels from constants
const VALID_POST_TYPES = new Set(
  PLATFORM_CONFIGS.flatMap(p => p.postTypes.map(t => t.label))
);

// Map shortened versions (without platform prefix) to full labels
const SHORT_TO_FULL_MAP = new Map<string, string>();
PLATFORM_CONFIGS.forEach(p => {
  p.postTypes.forEach(t => {
    const short = t.label.replace(/^(Facebook|Instagram|LinkedIn|WordPress)\s*[-–]\s*/i, '');
    SHORT_TO_FULL_MAP.set(short, t.label);
  });
});

const getCleanPostType = (type: string) => {
  if (!type) return 'Egyéb / Kampány';
  
  // 1. Exact match with full label
  if (VALID_POST_TYPES.has(type)) return type;
  
  // 2. Match with shortened version and return full label
  const cleaned = type.replace(/^(Facebook|Instagram|LinkedIn|WordPress)\s*[-–]\s*/i, '');
  const fullLabel = SHORT_TO_FULL_MAP.get(cleaned);
  if (fullLabel) return fullLabel;

  // 3. Everything else is categorized as "Egyéb / Kampány"
  return 'Egyéb / Kampány';
};

const KPICard = ({ title, value, change, icon: Icon, trend }: any) => (
  <div className="glass-card p-8 rounded-[32px] border border-border shadow-sm flex flex-col justify-between relative overflow-hidden group">
    {/* Decorative glow */}
    <div className="absolute -top-12 -right-12 w-32 h-32 bg-primary/10 blur-[64px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
    
    <div className="flex justify-between items-start mb-6 relative z-10">
      <div className="p-4 bg-primary/10 rounded-2xl text-primary group-hover:scale-110 transition-transform">
        <Icon className="w-6 h-6" />
      </div>
      {change && (
        <div className={`flex items-center gap-1 text-[11px] font-black uppercase tracking-wider px-3 py-1.5 rounded-xl backdrop-blur-sm border ${trend === 'up' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'}`}>
          {trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
          {change}
        </div>
      )}
    </div>
    <div className="relative z-10">
      <h3 className="text-muted-foreground text-xs font-black uppercase tracking-widest mb-2 opacity-60">{title}</h3>
      <p className="text-3xl font-black text-foreground tracking-tight">{value}</p>
    </div>
  </div>
);

interface AnalyticsDashboardProps {
  users: UserProfile[];
  posts: (GeneratedContent & { userId: string, userEmail: string })[];
  transactions: Transaction[];
}

const parsePrice = (priceStr?: string) => {
  if (!priceStr) return 0;
  const num = parseInt(priceStr.replace(/[^\d]/g, ''), 10);
  return isNaN(num) ? 0 : num;
};

const parseDate = (dateVal: any) => {
  if (!dateVal) return new Date(0);
  if (typeof dateVal === 'string') return new Date(dateVal);
  if (dateVal.toDate) return dateVal.toDate();
  return new Date(dateVal);
};

export const AnalyticsDashboard = ({ users, posts, transactions }: AnalyticsDashboardProps) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [dateRange, setDateRange] = useState('30d');
  const [selectedPlatformFilter, setSelectedPlatformFilter] = useState<string>('all');
  
  // Filter events based on date range
  const { filteredPosts, filteredTransactions, filteredUsers } = useMemo(() => {
    const now = new Date();
    const startDate = dateRange === 'all' ? new Date(0) : subDays(now, parseInt(dateRange));

    return {
      filteredPosts: posts.filter(p => isAfter(parseDate(p.createdAt), startDate)),
      filteredTransactions: transactions.filter(t => isAfter(parseDate(t.createdAt), startDate)),
      filteredUsers: users.filter(u => isAfter(parseDate(u.createdAt), startDate))
    };
  }, [posts, transactions, users, dateRange]);

  // --- CALCULATE KPIs ---
  const kpis = useMemo(() => {
    const activeUserIds = new Set([
      ...filteredPosts.map(p => p.userId),
      ...filteredTransactions.map(t => t.userId)
    ]);

    const totalRevenue = filteredTransactions
      .filter(t => t.type === 'purchase' || t.amount > 0)
      .reduce((sum, t) => sum + parsePrice(t.price), 0);

    const totalCreditsUsed = filteredTransactions
      .filter(t => t.type === 'usage' || t.amount < 0)
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);

    return {
      activeUsers: activeUserIds.size,
      totalRevenue,
      totalCreditsUsed,
      totalGenerations: filteredPosts.length
    };
  }, [filteredPosts, filteredTransactions]);

  // --- CHARTS DATA ---
  const groupByDate = (items: any[], dateExtractor: (item: any) => Date, valueExtractor: (item: any) => number) => {
    const grouped: Record<string, number> = {};
    items.forEach(item => {
      const d = dateExtractor(item);
      if (isNaN(d.getTime())) return;
      const key = format(d, 'yyyy-MM-dd');
      grouped[key] = (grouped[key] || 0) + valueExtractor(item);
    });
    return Object.entries(grouped)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, value]) => ({
        date: format(parseISO(date), 'MMM dd.', { locale: hu }),
        value
      }));
  };

  const revenueOverTime = useMemo(() => {
    return groupByDate(
      filteredTransactions.filter(t => t.type === 'purchase' || t.amount > 0),
      t => parseDate(t.createdAt),
      t => parsePrice(t.price)
    ).map(d => ({ date: d.date, revenue: d.value }));
  }, [filteredTransactions]);

  const generationsOverTime = useMemo(() => {
    return groupByDate(
      filteredPosts,
      p => parseDate(p.createdAt),
      () => 1
    ).map(d => ({ date: d.date, posts: d.value }));
  }, [filteredPosts]);

  const platformDistribution = useMemo(() => {
    const data: Record<string, number> = {};
    filteredPosts.forEach(p => {
      const plat = p.platform || 'Egyéb';
      data[plat] = (data[plat] || 0) + 1;
    });
    return Object.entries(data).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [filteredPosts]);

  const platformTypeDistribution = useMemo(() => {
    // 1. Get all possible types for the selected platform(s)
    const data: Record<string, number> = {};
    
    if (selectedPlatformFilter === 'all') {
      // For all platforms, add all possible types
      PLATFORM_CONFIGS.forEach(p => {
        p.postTypes.forEach(t => {
          data[t.label] = 0;
        });
      });
      data['Egyéb / Kampány'] = 0;
    } else {
      // For specific platform, add its types
      const platform = PLATFORM_CONFIGS.find(p => p.id === selectedPlatformFilter);
      if (platform) {
        platform.postTypes.forEach(t => {
          data[t.label] = 0;
        });
      }
      data['Egyéb / Kampány'] = 0;
    }

    // 2. Filter posts
    let relevantPosts = filteredPosts;
    if (selectedPlatformFilter !== 'all') {
      relevantPosts = relevantPosts.filter(p => p.platform === selectedPlatformFilter);
    }
    
    // 3. Count generations
    relevantPosts.forEach(p => {
      const type = getCleanPostType(p.type);
      data[type] = (data[type] || 0) + 1;
    });

    return Object.entries(data)
      .map(([name, value]) => ({ name, value }))
      .filter(item => item.name !== 'Egyéb / Kampány') // Strictly only questionnaire types
      .sort((a, b) => b.value - a.value);
  }, [filteredPosts, selectedPlatformFilter]);

  const packageDistribution = useMemo(() => {
    const data: Record<string, number> = {};
    filteredTransactions.filter(t => t.type === 'purchase' || t.amount > 0).forEach(t => {
      let pkgName = t.description.replace(' csomag vásárlása', '').replace(' (Regisztráció)', '').trim();
      if (!pkgName || pkgName === 'Nincs leírás') pkgName = 'Egyéb / Ismeretlen';
      data[pkgName] = (data[pkgName] || 0) + 1;
    });
    return Object.entries(data).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [filteredTransactions]);

  const creditUsageOverTime = useMemo(() => {
    return groupByDate(
      filteredTransactions.filter(t => t.type === 'usage' || t.amount < 0),
      t => parseDate(t.createdAt),
      t => Math.abs(t.amount)
    ).map(d => ({ date: d.date, credits: d.value }));
  }, [filteredTransactions]);

  const topUsers = useMemo(() => {
    const userStats: Record<string, { count: number, credits: number, email: string }> = {};
    
    filteredPosts.forEach(p => {
      if (!userStats[p.userId]) userStats[p.userId] = { count: 0, credits: 0, email: p.userEmail };
      userStats[p.userId].count += 1;
    });

    filteredTransactions.filter(t => t.type === 'usage' || t.amount < 0).forEach(t => {
      if (!userStats[t.userId]) userStats[t.userId] = { count: 0, credits: 0, email: t.userEmail || 'Ismeretlen' };
      userStats[t.userId].credits += Math.abs(t.amount);
    });

    return Object.entries(userStats)
      .map(([userId, stats]) => ({ userId, ...stats }))
      .sort((a, b) => b.credits - a.credits)
      .slice(0, 10);
  }, [filteredPosts, filteredTransactions]);

  // --- RENDER HELPERS ---
  const tabs = [
    { id: 'overview', label: 'Áttekintés', icon: BarChart3 },
    { id: 'credits', label: 'Kreditfelhasználás', icon: Zap },
    { id: 'revenue', label: 'Pénzügyek', icon: CreditCard },
    { id: 'platforms', label: 'Platformok', icon: LayoutGrid },
    { id: 'users', label: 'Top Felhasználók', icon: Users },
  ];

  return (
    <div className="space-y-8">
      {/* Header & Filters */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 glass-card p-6 rounded-[32px] border border-border">
        <div>
          <h2 className="text-2xl font-black tracking-tight">Analitika Dashboard</h2>
          <p className="text-sm text-muted-foreground font-medium">Termékhasználat, bevételek és aktivitás nyomon követése.</p>
        </div>
        <div className="flex items-center gap-3">
          <Select
            value={dateRange}
            onValueChange={(val) => setDateRange(val)}
          >
            <SelectTrigger className="w-32 bg-white/50 dark:bg-[#0F2E48]/50 backdrop-blur-md border border-border rounded-xl px-4 h-11 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition-all">
              <SelectValue placeholder="Időszak" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Elmúlt 7 nap</SelectItem>
              <SelectItem value="30d">Elmúlt 30 nap</SelectItem>
              <SelectItem value="90d">Elmúlt 90 nap</SelectItem>
              <SelectItem value="all">Minden időszak</SelectItem>
            </SelectContent>
          </Select>
          <button className="bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground border border-primary/20 px-6 py-2.5 rounded-xl text-sm font-black uppercase tracking-widest transition-all flex items-center gap-2 shadow-sm">
            <Download className="w-4 h-4" /> Export
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard title="Aktív Felhasználók" value={kpis.activeUsers} icon={Users} />
        <KPICard title="Teljes Bevétel" value={`${kpis.totalRevenue.toLocaleString()} Ft`} icon={TrendingUp} />
        <KPICard title="Elhasznált Kreditek" value={kpis.totalCreditsUsed.toLocaleString()} icon={Zap} />
        <KPICard title="Generált Posztok" value={kpis.totalGenerations.toLocaleString()} icon={Activity} />
      </div>

      {/* Tabs Navigation */}
      <div className="flex overflow-x-auto custom-scrollbar gap-2 pb-2 border-b border-border">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-3 rounded-t-xl font-bold text-sm whitespace-nowrap transition-colors ${
              activeTab === tab.id 
                ? 'bg-primary/10 text-primary border-b-2 border-primary' 
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="space-y-8">
        
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="glass-card p-8 rounded-[40px] border border-border shadow-lg">
                <h3 className="text-lg font-black tracking-tight mb-8 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-green-500" />
                  Bevétel alakulása
                </h3>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={revenueOverTime}>
                      <defs>
                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey="date" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value} Ft`} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        itemStyle={{ color: 'var(--foreground)', fontWeight: 'bold' }}
                        formatter={(value) => [`${value} Ft`, 'Bevétel']}
                      />
                      <Area type="monotone" dataKey="revenue" name="Bevétel" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="glass-card p-8 rounded-[40px] border border-border shadow-lg">
                <h3 className="text-lg font-black tracking-tight mb-8 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-blue-500" />
                  Generálások alakulása
                </h3>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={generationsOverTime}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey="date" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '12px' }}
                        cursor={{ fill: 'var(--secondary)', opacity: 0.4 }}
                        formatter={(value) => [value, 'Generált posztok']}
                      />
                      <Bar dataKey="posts" name="Posztok" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="glass-card p-8 rounded-[40px] border border-border shadow-lg lg:col-span-1">
                <h3 className="text-lg font-black tracking-tight mb-8 flex items-center gap-2">
                  <LayoutGrid className="w-5 h-5 text-purple-500" />
                  Platform eloszlás
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={platformDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                      >
                        {platformDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="glass-card p-8 rounded-[40px] border border-border shadow-lg lg:col-span-2 overflow-hidden">
                <h3 className="text-lg font-black tracking-tight mb-8 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-primary" />
                  Legutóbbi Vásárlások
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-muted-foreground uppercase bg-muted rounded-lg">
                      <tr>
                        <th className="px-4 py-3 rounded-l-lg">Felhasználó</th>
                        <th className="px-4 py-3">Dátum</th>
                        <th className="px-4 py-3">Típus</th>
                        <th className="px-4 py-3 text-right rounded-r-lg">Összeg</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTransactions.filter(e => e.type === 'purchase' || e.amount > 0).slice(-5).reverse().map((tx, i) => (
                        <tr key={i} className="border-b border-border/50 last:border-0 hover:bg-muted/50 transition-colors">
                          <td className="px-4 py-3 font-medium">{tx.userEmail || tx.userId}</td>
                          <td className="px-4 py-3 text-muted-foreground">{format(parseDate(tx.createdAt), 'MMM dd, HH:mm', { locale: hu })}</td>
                          <td className="px-4 py-3">
                            <span className="bg-green-500/10 text-green-500 px-2 py-1 rounded-md text-xs font-bold">Vásárlás</span>
                          </td>
                          <td className="px-4 py-3 text-right font-bold text-foreground">{tx.price || `${tx.amount} kredit`}</td>
                        </tr>
                      ))}
                      {filteredTransactions.filter(e => e.type === 'purchase' || e.amount > 0).length === 0 && (
                        <tr>
                          <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                            Nincs megjeleníthető vásárlás ebben az időszakban.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}

        {/* CREDITS TAB */}
        {activeTab === 'credits' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
              <h3 className="text-lg font-bold mb-6">Kreditfelhasználás időben</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={creditUsageOverTime}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="date" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '12px' }}
                      formatter={(value) => [value, 'Elhasznált kredit']}
                    />
                    <Line type="monotone" dataKey="credits" name="Kreditek" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
              <h3 className="text-lg font-bold mb-6">Legtöbbet használt platformok</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={platformDistribution} layout="vertical" margin={{ left: 40 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                    <XAxis type="number" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis dataKey="name" type="category" stroke="var(--foreground)" fontSize={12} tickLine={false} axisLine={false} width={100} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '12px' }}
                      cursor={{ fill: 'var(--secondary)', opacity: 0.4 }}
                      formatter={(value) => [value, 'Generálások']}
                    />
                    <Bar dataKey="value" name="Generálások" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* REVENUE TAB */}
        {activeTab === 'revenue' && (
          <div className="grid grid-cols-1 gap-6">
            <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
              <h3 className="text-lg font-bold mb-6">Bevétel alakulása</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenueOverTime}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="date" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${v} Ft`} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '12px' }} 
                      formatter={(value) => [`${value} Ft`, 'Bevétel']}
                    />
                    <Bar dataKey="revenue" name="Bevétel" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
              <h3 className="text-lg font-bold mb-6">Eladott csomagok megoszlása</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={packageDistribution} layout="vertical" margin={{ left: 100 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                    <XAxis type="number" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis dataKey="name" type="category" stroke="var(--foreground)" fontSize={12} tickLine={false} axisLine={false} width={150} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '12px' }}
                      cursor={{ fill: 'var(--secondary)', opacity: 0.4 }}
                      formatter={(value) => [value, 'Eladott darab']}
                    />
                    <Bar dataKey="value" name="Eladott darab" fill="#10b981" radius={[0, 4, 4, 0]} barSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* PLATFORMS TAB */}
        {activeTab === 'platforms' && (
          <div className="grid grid-cols-1 gap-6">
            <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <h3 className="text-lg font-bold">Generált posztok típusai</h3>
                <Select
                  value={selectedPlatformFilter}
                  onValueChange={(val) => setSelectedPlatformFilter(val)}
                >
                  <SelectTrigger className="glass-select w-44 font-bold border-none bg-muted/50 rounded-xl h-11">
                    <SelectValue placeholder="Platform" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Minden platform</SelectItem>
                    <SelectItem value="facebook">Facebook</SelectItem>
                    <SelectItem value="instagram">Instagram</SelectItem>
                    <SelectItem value="linkedin">LinkedIn</SelectItem>
                    <SelectItem value="wordpress">WordPress</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="min-h-[500px] h-[600px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={platformTypeDistribution} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                    <XAxis type="number" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis dataKey="name" type="category" stroke="var(--foreground)" fontSize={11} tickLine={false} axisLine={false} width={180} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '12px' }}
                      cursor={{ fill: 'var(--secondary)', opacity: 0.4 }}
                      formatter={(value) => [value, 'Generálások']}
                    />
                    <Bar dataKey="value" name="Generálások" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* USERS TAB */}
        {activeTab === 'users' && (
          <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
            <h3 className="text-lg font-bold mb-6">Top Aktív Felhasználók</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-muted rounded-lg">
                  <tr>
                    <th className="px-4 py-3 rounded-l-lg">Felhasználó</th>
                    <th className="px-4 py-3 text-right">Generálások</th>
                    <th className="px-4 py-3 text-right rounded-r-lg">Elhasznált Kreditek</th>
                  </tr>
                </thead>
                <tbody>
                  {topUsers.map((user, i) => (
                    <tr key={i} className="border-b border-border/50 last:border-0 hover:bg-muted/50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-bold">{user.email}</div>
                        <div className="text-xs text-muted-foreground">{user.userId}</div>
                      </td>
                      <td className="px-4 py-3 text-right font-medium">{user.count}</td>
                      <td className="px-4 py-3 text-right font-bold text-primary">{user.credits}</td>
                    </tr>
                  ))}
                  {topUsers.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                        Nincs adat a kiválasztott időszakban.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
