import React from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { StyleProfile } from '../types';
import { StyleProfileChart } from './StyleProfileChart';

const COLORS = ['#f97316', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];

export const StyleProfileDetailsPopup = ({ profile, onClose }: { profile: StyleProfile, onClose: () => void }) => {
  const pieData = profile.styleRatios ? Object.entries(profile.styleRatios).map(([name, value]) => ({ name, value })) : [];

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-card w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-lg shadow-sm border border-border p-8 relative custom-scrollbar"
      >
        <button onClick={onClose} className="absolute top-6 right-6 p-2 hover:bg-muted rounded-lg">
          <X className="w-6 h-6" />
        </button>

        <h2 className="text-3xl font-black mb-6">Brand profil Részletek</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h3 className="text-xl font-bold">Alapvető jellemzők</h3>
            <p><strong>Hangnem:</strong> {profile.tone}</p>
            <p><strong>Megszólítás:</strong> {profile.address}</p>
            <p><strong>Célközönség:</strong> {profile.targetAudience}</p>
            <p><strong>Összegzés:</strong> {profile.executiveSummary}</p>
            
            <h3 className="text-xl font-bold">Irányelvek</h3>
            <p><strong>Brand:</strong> {profile.brandGuidelines}</p>
            <p><strong>Stílus:</strong> {profile.combinedDescription}</p>
            <p><strong>Strukturális:</strong> {profile.structuralGuidelines}</p>
            <p><strong>Nyelvi:</strong> {profile.linguisticGuidelines}</p>
            <p><strong>Egyedi utasítások:</strong> {profile.customInstructions}</p>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-bold">Stílusarányok</h3>
            <StyleProfileChart styleRatios={profile.styleRatios || {}} />
            <p><strong>Top Stílusok:</strong> {profile.topStyles?.join(', ')}</p>
            
            <h3 className="text-xl font-bold">Platform specifikus beállítások</h3>
            <div className="text-sm space-y-1">
              <p><strong>Instagram:</strong> Emoji: {profile.igEmojiIntensity}, Hashtag: {profile.igHashtagStrategy}, Hossz: {profile.igLineLength}</p>
              <p><strong>LinkedIn:</strong> Hangnem: {profile.liTone}, Formázás: {profile.liFormat}, Hossz: {profile.liLength}</p>
              <p><strong>Facebook:</strong> Hangnem: {profile.fbTone}, Emoji: {profile.fbEmojis}, Interakció: {profile.fbEngagement}</p>
              <p><strong>WordPress:</strong> Stílus: {profile.wpStyle}, SEO: {profile.wpSeo}, Bekezdés: {profile.wpParagraphLength}</p>
            </div>
          </div>
        </div>

        <div className="mt-8 space-y-4">
          <h3 className="text-xl font-bold">Tiltott Szavak</h3>
          <div className="flex flex-wrap gap-2">
            {Array.isArray(profile.forbiddenWords) && profile.forbiddenWords.map(word => (
              <span key={word} className="px-4 py-2 rounded-lg text-sm">{word}</span>
            ))}
          </div>

          <h3 className="text-xl font-bold">Példa Szöveg</h3>
          <p className="p-4 bg-muted rounded-lg text-muted-foreground italic">{profile.sampleText}</p>
          
          <h3 className="text-xl font-bold">Példa Promtok</h3>
          <ul className="list-disc pl-5 space-y-1">
            {profile.samplePrompts?.map((prompt, idx) => <li key={idx}>{prompt}</li>)}
          </ul>
        </div>
      </motion.div>
    </div>
  );
};
