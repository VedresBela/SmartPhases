import React, { useState } from 'react';
import DOMPurify from 'dompurify';
import { 
  Facebook, 
  Instagram, 
  Linkedin, 
  Globe, 
  MoreHorizontal, 
  ThumbsUp, 
  MessageCircle, 
  Share2, 
  Heart, 
  Bookmark, 
  Send,
  User,
  Eye,
  Edit2,
  Edit3,
  ChevronLeft,
  ChevronRight,
  Video,
  Sparkles
} from 'lucide-react';
import { Platform, PostType, CarouselSlide, ContentPackage, PreparedContentViewModel } from '../types';
import { PLATFORM_CONFIGS } from '../constants';
import { toast } from 'react-hot-toast';

interface PreviewProps {
  viewModel: PreparedContentViewModel;
  platform: Platform;
  postType: PostType;
  image?: string | null;
  images?: string[];
  onContentChange?: (val: string) => void;
  onTitleChange?: (val: string) => void;
  onEditClick?: () => void;
  onSlideImageRegenerate?: (index: number, prompt: string) => Promise<void>;
  onSlidePromptChange?: (index: number, prompt: string, text?: string, description?: string) => void;
  onSlideTextRegenerate?: (index: number) => void;
  isGenerating?: boolean;
  profileCredits?: number;
  formData?: any;
  normalizedData?: import("../types").NormalizedFormData;
  regeneratingSlideIndex?: number | null;
}

const HtmlContent: React.FC<{ html: string; className?: string }> = ({ html, className }) => {
  return (
    <div 
      className={`prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap ${className}`}
      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html) }}
    />
  );
};

const ImageGallery: React.FC<{ images: string[] }> = ({ images }) => {
  if (!images || images.length === 0) return null;
  if (images.length === 1) {
    return <img src={images[0]} alt="Post" className="w-full h-auto object-cover" referrerPolicy="no-referrer" />;
  }

  return (
    <div className={`grid gap-0.5 ${images.length === 2 ? 'grid-cols-2' : images.length === 3 ? 'grid-cols-2' : 'grid-cols-2'}`}>
      {images.slice(0, 4).map((img, idx) => (
        <div key={idx} className={`relative aspect-square overflow-hidden ${images.length === 3 && idx === 0 ? 'row-span-2 aspect-auto' : ''}`}>
          <img src={img} alt={`Post ${idx}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          {idx === 3 && images.length > 4 && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white font-black text-xl">
              +{images.length - 4}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export const FacebookPreview: React.FC<PreviewProps> = ({ viewModel, image, images, onEditClick }) => {
  const safeImages = Array.isArray(images) ? images : (typeof images === 'string' ? [images] : []);
  const displayImages = safeImages.length > 0 ? safeImages : image ? [image] : [];

  return (
    <div className="w-full glass-card border border-white/5 rounded-[40px] shadow-2xl max-w-[500px] mx-auto overflow-hidden animate-in fade-in zoom-in duration-500">
      <div className="p-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center border border-border">
            <User className="w-6 h-6 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">SmartPhases Stúdió</p>
            <p className="text-[10px] text-muted-foreground font-medium">Éppen most • <Globe className="inline w-2.5 h-2.5" /></p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={onEditClick}
            className="p-1.5 hover:bg-primary/10 rounded-lg transition-colors text-primary"
            title="Szuper szerkesztés"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <MoreHorizontal className="w-5 h-5 text-muted-foreground" />
        </div>
      </div>
      
      <div className="px-3 pb-3">
        <HtmlContent 
          html={viewModel.renderedHtml || ''} 
          className="text-sm text-foreground"
        />
      </div>

      {displayImages.length > 0 && (
        <div className="border-y border-border">
          <ImageGallery images={displayImages} />
        </div>
      )}

      <div className="p-3 border-t border-border flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button className="flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-all active:scale-[0.98]">
            <ThumbsUp className="w-4 h-4" />
            <span className="text-xs font-bold">Tetszik</span>
          </button>
          <button className="flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-all active:scale-95">
            <MessageCircle className="w-4 h-4" />
            <span className="text-xs font-bold">Hozzászólás</span>
          </button>
        </div>
        <button className="flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-all active:scale-95">
          <Share2 className="w-4 h-4" />
          <span className="text-xs font-bold">Megosztás</span>
        </button>
      </div>
    </div>
  );
};

export const InstagramPreview: React.FC<PreviewProps> = ({ 
  platform,
  postType, 
  viewModel,
  image, 
  images,
  onEditClick,
  onSlideImageRegenerate,
  onSlidePromptChange,
  onSlideTextRegenerate,
  isGenerating,
  profileCredits,
  formData,
  normalizedData,
  regeneratingSlideIndex
}) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const safeImages = Array.isArray(images) ? images : (typeof images === 'string' ? [images] : []);
  const safeImage = image || safeImages[0] || null;
  const isReel = postType.id === 'ig_reel';
  const isCarousel = postType.id === 'ig_carousel' || safeImages.length > 1 || (viewModel.slides && viewModel.slides.length > 0);
  
  // Use structured slides from viewModel
  const displaySlides = viewModel.slides && viewModel.slides.length > 0 
    ? viewModel.slides 
    : (isCarousel && safeImages.length > 0 ? safeImages.map((url, i) => ({ 
        id: String(i), 
        text: '', 
        imagePrompt: '', 
        image: url,
        plainText: ''
      })) : []);
  
  const currentImage = isCarousel ? displaySlides?.[activeSlide]?.image : safeImage;
  const currentSlideText = isCarousel 
    ? displaySlides?.[activeSlide]?.text 
    : (normalizedData?.metadata?.textOnImage || formData?.textOnImage || formData?.text_on_image 
        ? viewModel.plainTextContent.split('\n')[0] 
        : null);
  
  const totalSlides = isCarousel ? displaySlides?.length || 0 : 0;
  const PlatformIcon = platform === 'instagram' ? Instagram : (platform === 'facebook' ? Facebook : (platform === 'linkedin' ? Linkedin : Globe));

  return (
    <div className="flex flex-col gap-6">
      <div className={`glass-card border border-white/5 rounded-[40px] shadow-2xl mx-auto overflow-hidden w-full ${isReel ? 'max-w-[350px]' : 'max-w-[450px]'} animate-in fade-in zoom-in duration-500`}>
        <div className="p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-tr from-[#D98B2B] via-red-500 to-purple-600 p-[1.5px] rounded-full">
              <div className="w-full h-full bg-card rounded-full flex items-center justify-center p-[1px]">
                 <div className="w-full h-full bg-muted rounded-full flex items-center justify-center">
                   <User className="w-4 h-4 text-muted-foreground" />
                 </div>
              </div>
            </div>
            <p className="text-xs font-bold text-foreground">smartphases_studio</p>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={onEditClick}
              className="p-1.5 hover:bg-primary/10 rounded-lg transition-colors text-primary"
              title="Szuper szerkesztés"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            < MoreHorizontal className="w-5 h-5 text-muted-foreground" />
          </div>
        </div>

        <div className={`bg-muted/50 flex items-center justify-center relative ${isReel ? 'aspect-[9/16]' : 'aspect-square'}`}>
          {currentImage ? (
            <>
              <img src={currentImage} alt="IG Post" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              {/* Optional Loader for Image Regeneration within Carousel Preview */}
              {isCarousel && regeneratingSlideIndex === activeSlide && (
                 <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-[100] flex flex-col items-center justify-center gap-3">
                   <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                   <span className="text-[10px] font-black text-primary uppercase tracking-tighter">Új kép betöltése...</span>
                 </div>
              )}
              {/* Slides specific rendering removed ad-hoc access to slides[] props, use displaySlides derived from viewModel */}
              {(currentSlideText || (isCarousel && displaySlides?.[activeSlide] && 'description' in displaySlides[activeSlide])) && (
                <div className={`absolute inset-0 flex flex-col p-8 text-center overflow-hidden z-10 ${
                  displaySlides?.[activeSlide]?.textPosition === 'top' ? 'justify-start' : 
                  displaySlides?.[activeSlide]?.textPosition === 'bottom' ? 'justify-end' : 
                  'justify-center'
                }`}>
                  <p 
                    className={`relative z-10 font-black leading-tight drop-shadow-xl uppercase tracking-tighter italic transition-all ${displaySlides?.[activeSlide]?.fontFamily || normalizedData?.metadata?.font_family || formData?.font_family || 'font-sans'}`}
                    style={{ 
                      color: displaySlides?.[activeSlide]?.textColor || '#ffffff',
                      fontSize: displaySlides?.[activeSlide]?.fontSize ? `${displaySlides[activeSlide].fontSize}px` : '24px',
                      textAlign: displaySlides?.[activeSlide]?.textAlign || 'center',
                      textShadow: '2px 2px 10px rgba(0,0,0,0.8), 0px 0px 20px rgba(0,0,0,0.4)'
                    }}
                  >
                    {/* Use plain text for overlay to avoid HTML leaking into image overlay */}
                    {displaySlides?.[activeSlide]?.plainText || currentSlideText}
                  </p>
                  {isCarousel && displaySlides?.[activeSlide]?.description && (
                    <p className={`relative z-10 text-white/95 text-sm mt-4 font-medium leading-relaxed max-w-[85%] drop-shadow-lg transition-all ${
                      displaySlides?.[activeSlide]?.textAlign === 'left' ? 'mr-auto text-left' : 
                      displaySlides?.[activeSlide]?.textAlign === 'right' ? 'ml-auto text-right' : 
                      'mx-auto'
                    }`}
                    style={{ textShadow: '1px 1px 5px rgba(0,0,0,0.8)' }}
                    >
                      {displaySlides[activeSlide]?.description}
                    </p>
                  )}
                </div>
              )}
              {isReel && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#0F2E48]/20 group hover:bg-[#0F2E48]/40 transition-all">
                  <button 
                    onClick={() => toast.success('VEO videó generálása hamarosan elérhető lesz!', { icon: '🎥' })}
                    className="glass-btn-primary w-full py-3 flex items-center justify-center gap-2"
                  >
                    <Video className="w-4 h-4" />
                    Generálás VEO-val
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="w-full h-full text-muted-foreground flex flex-col items-center justify-center gap-2 bg-muted relative">
              {(currentSlideText || (isCarousel && displaySlides?.[activeSlide]?.description)) ? (
                <div className={`absolute inset-0 flex flex-col p-8 text-center z-10 ${
                  displaySlides?.[activeSlide]?.textPosition === 'top' ? 'justify-start' : 
                  displaySlides?.[activeSlide]?.textPosition === 'bottom' ? 'justify-end' : 
                  'justify-center'
                }`}>
                  <p 
                    className={`font-black leading-tight uppercase tracking-tighter italic transition-all ${displaySlides?.[activeSlide]?.fontFamily || formData?.font_family || 'font-sans'}`}
                    style={{ 
                      color: displaySlides?.[activeSlide]?.textColor || 'var(--primary)',
                      fontSize: displaySlides?.[activeSlide]?.fontSize ? `${displaySlides[activeSlide].fontSize}px` : '24px',
                      textAlign: displaySlides?.[activeSlide]?.textAlign || 'center'
                    }}
                  >
                    {currentSlideText}
                  </p>
                  {isCarousel && displaySlides?.[activeSlide]?.description && (
                    <p className={`text-muted-foreground text-sm mt-4 font-medium leading-relaxed max-w-[80%] transition-all ${
                      displaySlides?.[activeSlide]?.textAlign === 'left' ? 'mr-auto text-left' : 
                      displaySlides?.[activeSlide]?.textAlign === 'right' ? 'ml-auto text-right' : 
                      'mx-auto'
                    }`}>
                      {displaySlides[activeSlide].description}
                    </p>
                  )}
                </div>
              ) : (
                <>
                  <PlatformIcon className="w-12 h-12 opacity-20" />
                  <span className="text-[10px] font-bold uppercase tracking-widest opacity-30">Nincs kép</span>
                </>
              )}
            </div>
          )}

          {isCarousel && totalSlides > 1 && (
            <div className="absolute bottom-4 right-4 bg-[#0F2E48]/60 text-primary-foreground text-[10px] font-bold px-4 py-2 rounded-lg z-20">
              {activeSlide + 1} / {totalSlides}
            </div>
          )}

          {isCarousel && totalSlides > 1 && (
            <>
              <button 
                onClick={() => setActiveSlide(prev => Math.max(0, prev - 1))}
                className={`absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-primary-foreground/20 backdrop-blur-sm rounded-full flex items-center justify-center text-primary-foreground z-20 transition-all active:scale-95 ${activeSlide === 0 ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setActiveSlide(prev => Math.min(totalSlides - 1, prev + 1))}
                className={`absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-primary-foreground/20 backdrop-blur-sm rounded-full flex items-center justify-center text-primary-foreground z-20 transition-all active:scale-95 ${activeSlide === totalSlides - 1 ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        <div className="p-3 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Heart className="w-6 h-6 text-foreground" />
              <MessageCircle className="w-6 h-6 text-foreground" />
              <Send className="w-6 h-6 text-foreground" />
            </div>
            <Bookmark className="w-6 h-6 text-foreground" />
          </div>
        </div>
      </div>

      {/* Caption moved below the post container */}
      <div className={`mx-auto space-y-1 w-full ${isReel ? 'max-w-[350px]' : 'max-w-[450px]'}`}>
        <p className="text-xs font-bold text-foreground">smartphases_studio</p>
        <HtmlContent 
          html={viewModel.renderedHtml || ''} 
          className="text-xs text-muted-foreground"
        />
        <p className="text-[10px] text-muted-foreground uppercase font-medium pt-2">Éppen most</p>
      </div>
    </div>
  );
};

export const LinkedinPreview: React.FC<PreviewProps> = ({ viewModel, image, images, onEditClick }) => {
  const safeImages = Array.isArray(images) ? images : (typeof images === 'string' ? [images] : []);
  const displayImages = safeImages.length > 0 ? safeImages : image ? [image] : [];

  return (
    <div className="w-full glass-card border border-white/5 rounded-[40px] shadow-2xl max-w-[550px] mx-auto overflow-hidden animate-in fade-in zoom-in duration-500">
      <div className="p-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-12 h-12 bg-muted rounded flex items-center justify-center border border-border">
            <Globe className="w-8 h-8 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">SmartPhases Stúdió</p>
            <p className="text-[10px] text-muted-foreground font-medium">Social Media & Content Marketing Agency</p>
            <p className="text-[10px] text-muted-foreground font-medium">Éppen most • <Globe className="inline w-2.5 h-2.5" /></p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={onEditClick}
            className="p-1.5 hover:bg-primary/10 rounded-lg transition-colors text-primary"
            title="Szuper szerkesztés"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button className="text-primary text-sm font-bold hover:bg-primary/10 px-2 py-1 rounded transition-colors">+ Követés</button>
        </div>
      </div>
      
      <div className="px-3 pb-3">
        <HtmlContent 
          html={viewModel.renderedHtml || ''} 
          className="text-sm text-foreground"
        />
      </div>

      {displayImages.length > 0 && (
        <div className="border-y border-border">
          <ImageGallery images={displayImages} />
        </div>
      )}

      <div className="px-3 py-2 border-t border-border flex items-center gap-6">
        <button className="flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-all active:scale-95">
          <ThumbsUp className="w-5 h-5" />
          <span className="text-xs font-bold">Tetszik</span>
        </button>
        <button className="flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-all active:scale-95">
          <MessageCircle className="w-5 h-5" />
          <span className="text-xs font-bold">Hozzászólás</span>
        </button>
        <button className="flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-all active:scale-95">
          <Share2 className="w-5 h-5" />
          <span className="text-xs font-bold">Megosztás</span>
        </button>
        <button className="flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-all active:scale-95">
          <Send className="w-5 h-5" />
          <span className="text-xs font-bold">Küldés</span>
        </button>
      </div>
    </div>
  );
};

export const WordpressPreview: React.FC<PreviewProps> = ({ viewModel, image, images, onTitleChange, onEditClick }) => {
  const [isEditing, setIsEditing] = useState(false);
  const safeImages = Array.isArray(images) ? images : (typeof images === 'string' ? [images] : []);
  const displayImages = safeImages.length > 0 ? safeImages : image ? [image] : [];

  return (
    <div className="w-full glass-card border border-white/5 rounded-[32px] sm:rounded-[48px] shadow-2xl max-w-[900px] mx-auto overflow-hidden animate-in fade-in zoom-in duration-500">
      {/* Browser Bar */}
      <div className="h-10 sm:h-12 bg-muted/50 border-b border-border flex items-center px-4 gap-2">
        <div className="hidden sm:flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-400" />
          <div className="w-3 h-3 rounded-full bg-[#D98B2B]" />
          <div className="w-3 h-3 rounded-full bg-green-400" />
        </div>
        <div className="flex-1 bg-background border border-border rounded-full h-7 flex items-center px-3 gap-2 overflow-hidden">
          <Globe className="w-3 h-3 text-muted-foreground shrink-0" />
          <span className="text-[10px] text-muted-foreground font-medium truncate">archphases.hu/epitoipari-koltsegvetes-keszites/</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={onEditClick}
            className="p-1.5 hover:bg-primary/10 rounded-lg transition-colors text-primary"
            title="Szuper szerkesztés"
          >
            <Edit3 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-8 md:p-16 space-y-8 sm:space-y-12">
        {/* Post Header */}
        <div className="space-y-4 sm:space-y-6 max-w-3xl mx-auto">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="bg-primary text-primary-foreground text-[10px] sm:text-xs px-2 py-1 rounded-md font-bold">Építőipar</span>
            <div className="h-px w-4 sm:w-8 bg-border" />
            <span className="text-[9px] sm:text-[10px] text-muted-foreground font-bold uppercase tracking-widest shrink-0">2026. Március 24.</span>
          </div>
          
          {isEditing ? (
            <input 
              type="text"
              value={viewModel.title || ''}
              onChange={(e) => onTitleChange?.(e.target.value)}
              className="w-full bg-transparent border-none outline-none text-3xl sm:text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] focus:ring-0 p-0"
              placeholder="Blog címe..."
            />
          ) : (
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1]">
              {viewModel.title || 'Építőipari költségvetés készítés: Hogyan tervezzünk okosan?'}
            </h1>
          )}
          
          <div className="flex items-center gap-4 pt-4">
            <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center border border-border">
              <User className="w-6 h-6 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xs font-bold text-foreground">ArchPhases</p>
              <p className="text-[10px] text-muted-foreground font-medium">Szakértői tartalom</p>
            </div>
          </div>
        </div>

        {/* Featured Image */}
        {displayImages.length > 0 && (
          <div className="rounded-lg overflow-hidden shadow-sm relative group">
            <ImageGallery images={displayImages} />
          </div>
        )}

        {/* Content Area */}
        <div className="max-w-3xl mx-auto">
          <div className="prose prose-lg dark:prose-invert prose-gray max-w-none prose-headings:font-black prose-headings:tracking-tight prose-p:leading-relaxed prose-p:text-muted-foreground prose-strong:text-foreground prose-a:text-primary prose-a:no-underline hover:prose-a:underline">
            <HtmlContent 
              html={viewModel.renderedHtml || ''} 
              className="text-lg text-muted-foreground font-normal"
            />
          </div>

          {/* Post Footer / Tags */}
          {!isEditing && (
            <div className="mt-16 pt-8 border-t border-border flex flex-wrap gap-2">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mr-2">Címkék:</span>
              {['#építőipar', '#költségvetés', '#kivitelezés', '#tervezés'].map(tag => (
                <span key={tag} className="text-[10px] font-bold text-muted-foreground hover:text-primary cursor-pointer transition-colors">{tag}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const PlatformPreviews: React.FC<PreviewProps> = (props) => {
  const { platform } = props;

  switch (platform) {
    case 'facebook':
      return <FacebookPreview {...props} />;
    case 'instagram':
      return <InstagramPreview {...props} />;
    case 'linkedin':
      return <LinkedinPreview {...props} />;
    case 'wordpress':
      return <WordpressPreview {...props} />;
    default:
      return null;
  }
};
