import React, { useState } from 'react';
import { useTheme } from 'next-themes';
import { BarChart3, TrendingUp, Users, Eye, Search, Filter, ChevronRight } from 'lucide-react';
import { useBrandKits } from '../BrandKitContext';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";

export default function AnalyticsPage() {
  const { activeBrandKit, brandKits, setTempActiveBrandKitId } = useBrandKits();
  const { theme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterBrandKitId, setFilterBrandKitId] = useState<string>('all');
  const [filterPlatform, setFilterPlatform] = useState<string>('all');
  const [filterCampaign, setFilterCampaign] = useState<string>('all');

  React.useEffect(() => {
    // Override sidebar color to match current page filter
    setTempActiveBrandKitId(filterBrandKitId);
    
    return () => {
      // Clear temp state on leave
      setTempActiveBrandKitId(null);
    };
  }, [filterBrandKitId, setTempActiveBrandKitId]);

  const filteredBrandKit = React.useMemo(() => {
    if (filterBrandKitId !== 'all') {
      return brandKits.find((kit: any) => kit.id === filterBrandKitId) || null;
    }
    return activeBrandKit;
  }, [filterBrandKitId, brandKits, activeBrandKit]);

  const brandColor = filteredBrandKit?.color;

  const getComplementaryColor = (hex: string) => {
    if (!hex || hex.length < 7) return "#0F2E48";
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const compR = (255 - r).toString(16).padStart(2, "0");
    const compG = (255 - g).toString(16).padStart(2, "0");
    const compB = (255 - b).toString(16).padStart(2, "0");
    return `#${compR}${compG}${compB}`;
  };

  const getContrastColor = (hexcolor: string) => {
    if (!hexcolor) return "#0F2E48";
    const r = parseInt(hexcolor.slice(1, 3), 16);
    const g = parseInt(hexcolor.slice(3, 5), 16);
    const b = parseInt(hexcolor.slice(5, 7), 16);
    const yiq = (r * 299 + g * 587 + b * 114) / 1000;
    return yiq >= 128 ? "#0F2E48" : "#ffffff";
  };

  const sectionBgColor = brandColor
    ? theme === "dark"
      ? getComplementaryColor(brandColor)
      : brandColor
    : undefined;

  const sectionTextColor = sectionBgColor ? getContrastColor(sectionBgColor) : undefined;

  return (
    <div className="w-full h-full min-h-screen transition-colors duration-500 relative">
      <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8 flex flex-col">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 mt-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="space-y-4">
            <div className="flex items-center gap-3 font-black text-[10px] uppercase tracking-[0.4em] opacity-60">
              <div className="w-12 h-[2px] bg-primary rounded-full transition-colors" />
              Statistics
            </div>
            <h1 className="text-5xl sm:text-6xl md:text-8xl font-black tracking-tighter leading-[1.1] uppercase">
              Analitika és<br />
              <span className="text-primary">Adatok</span>
            </h1>
            <p className="text-base font-medium max-w-xl leading-relaxed opacity-70 mt-4">
              Kövesd nyomon a {filteredBrandKit ? filteredBrandKit.name : 'Tartalomstúdió'} tartalmainak sikerét és hatékonyságát valós időben.
            </p>
          </div>
          <div className="p-6 rounded-[32px] bg-[#0F2E48]/5 dark:bg-[#0F2E48]/20 backdrop-blur-xl border border-[#0F2E48]/5 dark:border-white/10 shadow-xl self-start lg:self-end">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-primary" />
              </div>
              <div style={{ color: sectionTextColor || "inherit" }}>
                <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Rendszer Státusz</p>
                <p className="text-sm font-bold italic">Adatgyűjtés folyamatban</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="glass-card border border-white/5 rounded-[40px] p-6 shadow-2xl relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
          <div className="flex flex-col lg:flex-row gap-4 relative z-10">
            <div className="relative flex-1 flex gap-4">
              <div className="relative flex-1 group">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <input 
                  type="text"
                  placeholder="Keresés az adatok között..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#0F2E48]/5 dark:bg-white/5 border border-white/10 rounded-2xl pl-14 pr-6 py-4 text-sm font-bold focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary/50 transition-all shadow-inner"
                  style={sectionTextColor ? { color: 'inherit' } : {}}
                />
              </div>
            </div>
            
            <div className="flex flex-wrap gap-3">
              <div className="relative min-w-[200px]">
                <Select
                  value={filterBrandKitId}
                  onValueChange={(val) => setFilterBrandKitId(val)}
                >
                  <SelectTrigger className="w-full bg-black/5 dark:bg-white/5 border border-white/10 rounded-2xl pl-12 pr-10 py-4 h-14 text-xs font-black uppercase tracking-widest focus:outline-none focus:ring-4 focus:ring-primary/20 transition-all border-none shadow-inner flex items-center justify-start text-left">
                    <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none z-10" />
                    <SelectValue placeholder="Minden brand" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Minden brand</SelectItem>
                    {brandKits?.map((kit) => (
                      <SelectItem key={kit.id} value={kit.id}>
                        {kit.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="relative min-w-[180px]">
                <Select
                  value={filterPlatform}
                  onValueChange={(val) => setFilterPlatform(val)}
                >
                  <SelectTrigger className="w-full bg-black/5 dark:bg-white/5 border border-white/10 rounded-2xl pl-12 pr-10 py-4 h-14 text-xs font-black uppercase tracking-widest focus:outline-none focus:ring-4 focus:ring-primary/20 transition-all border-none shadow-inner flex items-center justify-start text-left">
                    <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none z-10" />
                    <SelectValue placeholder="Minden platform" />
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
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'Összes Elérés', value: '-', icon: Eye },
            { label: 'Aktivitás', value: '-', icon: TrendingUp },
            { label: 'Új Követők', value: '-', icon: Users },
            { label: 'Generált Posztok', value: '-', icon: BarChart3 },
          ].map((stat, i) => (
            <div key={i} className="glass-card border border-white/5 rounded-[40px] p-8 shadow-2xl group transition-all duration-500 hover:-translate-y-2">
              <div className="flex items-center gap-5 mb-6">
                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center shadow-inner group-hover:scale-110 transition-all duration-500">
                  <stat.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="glass-label" style={sectionTextColor ? { color: 'inherit', opacity: 0.6 } : {}}>{stat.label}</h3>
              </div>
              <p className="text-4xl font-black tracking-tighter" style={sectionTextColor ? { color: 'inherit' } : { color: 'var(--foreground)' }}>{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="glass-card border border-white/5 rounded-[48px] p-12 shadow-2xl min-h-[450px] flex flex-col items-center justify-center text-center relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000 pointer-events-none" />
          <div className="w-24 h-24 bg-primary/5 rounded-full flex items-center justify-center mb-8 shadow-inner animate-pulse">
            <BarChart3 className="w-12 h-12 text-primary opacity-40" />
          </div>
          <h2 className="text-3xl font-black mb-4 tracking-tight" style={sectionTextColor ? { color: 'inherit' } : {}}>Részletes adatok hamarosan</h2>
          <p className="max-w-lg text-lg font-medium leading-relaxed opacity-70" style={sectionTextColor ? { color: 'inherit' } : { color: 'var(--muted-foreground)' }}>
            Az automatizált posztolás után a platformokról visszaérkező adatokat itt látod majd valós időben, mélyelemzéssel segítve a fejlődésedet.
          </p>
        </div>
      </div>
    </div>
  );
}
