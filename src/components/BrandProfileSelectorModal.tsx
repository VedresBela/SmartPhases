import React from 'react';
import { Modal } from './Modal';
import { useBrandKits } from '../BrandKitContext';
import { Sparkles, Check, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

interface BrandProfileSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BrandProfileSelectorModal: React.FC<BrandProfileSelectorModalProps> = ({ isOpen, onClose }) => {
  const { brandKits, activeBrandKitId, setActiveBrandKitId } = useBrandKits();
  const navigate = useNavigate();

  const handleSelect = async (id: string) => {
    await setActiveBrandKitId(id);
    onClose();
  };

  const handleCreateNew = () => {
    onClose();
    navigate('/brand-profiles');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Válassz brand profilt"
      icon={<Sparkles className="w-5 h-5" />}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3">
          {brandKits.map((kit) => (
            <button
              key={kit.id}
              onClick={() => handleSelect(kit.id)}
              className={`flex items-center justify-between p-4 rounded-lg border-2 transition-all text-left ${
                activeBrandKitId === kit.id 
                  ? 'border-primary bg-primary/5' 
                  : 'border-border bg-card hover:border-primary/50'
              }`}
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 "
                  style={{ backgroundColor: kit.color || 'var(--primary)' }}
                >
                  <span className="text-white font-bold text-lg">
                    {kit.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="overflow-hidden">
                  <h4 className="font-bold text-foreground truncate">{kit.name}</h4>
                  <p className="text-xs text-muted-foreground truncate">{kit.company || 'Nincs cég megadva'}</p>
                </div>
              </div>
              {activeBrandKitId === kit.id && (
                <div className="w-6 h-6 rounded-lg bg-primary flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5 text-primary-foreground" />
                </div>
              )}
            </button>
          ))}
          
          {brandKits.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <p className="text-sm">Még nincs létrehozva brand profil.</p>
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-border">
          <Button 
            onClick={handleCreateNew}
            variant="outline"
            className="w-full rounded-lg border-dashed border-2 hover:border-primary hover:bg-primary/5 transition-all h-12"
          >
            <Plus className="w-4 h-4 mr-2" />
            Új brand profil létrehozása
          </Button>
        </div>
      </div>
    </Modal>
  );
};
