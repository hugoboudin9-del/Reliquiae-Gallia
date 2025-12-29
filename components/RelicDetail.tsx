import React, { useRef } from 'react';
import { Relic, RelicHistory } from '../types.ts';
import { getRelicDetailedInfo } from '../services/geminiService.ts';
import { RELICS_DATA } from '../constants.ts';

interface RelicDetailProps {
  relic: Relic;
  onClose: () => void;
  onUpdateImage: (url: string) => void;
  onSwitchRelic: (relic: Relic) => void;
  showChoiceButton?: boolean;
  onShowChoice?: () => void;
}

const RelicDetail: React.FC<RelicDetailProps> = ({ 
  relic, 
  onClose, 
  onUpdateImage, 
  onSwitchRelic, 
  showChoiceButton,
  onShowChoice 
}) => {
  const [history, setHistory] = React.useState<RelicHistory | null>(null);
  const [loading, setLoading] = React.useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const fetchInfo = async () => {
      setLoading(true);
      const info = await getRelicDetailedInfo(relic.name, relic.saint);
      setHistory(info);
      setLoading(false);
    };
    fetchInfo();
  }, [relic.id]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-white overflow-hidden mobile-safe-top mobile-safe-bottom h-full">
      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />

      {/* Hero Image Section */}
      <div className="relative h-72 md:h-96 flex-shrink-0">
        <img src={relic.imageUrl} alt={relic.name} className="w-full h-full object-cover shadow-inner" />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-900 via-stone-900/10 to-transparent flex flex-col justify-end p-6 md:p-10">
          
          <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-20">
            {showChoiceButton ? (
              <button 
                onClick={onShowChoice} 
                className="bg-stone-900/90 hover:bg-stone-900 text-amber-400 rounded-full py-2.5 px-5 backdrop-blur-xl transition-all flex items-center gap-3 text-[10px] font-cinzel font-bold shadow-2xl border border-white/10"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M15 19l-7-7 7-7" /></svg>
                AUTRES TRÉSORS ICI
              </button>
            ) : <div />}
            
            <button onClick={onClose} className="bg-white/20 hover:bg-white/40 text-white rounded-full p-3 backdrop-blur-xl transition-all shadow-xl border border-white/20">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <p className="text-amber-400 font-cinzel text-xs md:text-base uppercase tracking-[0.5em] mb-2 font-bold drop-shadow-md">{relic.saint}</p>
          <h2 className="text-white text-3xl md:text-5xl font-cinzel font-bold leading-tight drop-shadow-lg">{relic.name}</h2>
        </div>
      </div>

      {/* Content Section */}
      <div className="flex-1 overflow-y-auto p-6 md:p-12 space-y-12 bg-stone-50/40">
        <div className="grid grid-cols-2 gap-10 border-b border-stone-200 pb-8">
          <div className="space-y-1.5">
            <h3 className="text-stone-400 text-[10px] font-cinzel uppercase tracking-widest">Lieu Saint</h3>
            <p className="text-stone-900 font-bold text-base md:text-xl leading-tight">{relic.city}</p>
          </div>
          <div className="text-right space-y-1.5">
            <h3 className="text-stone-400 text-[10px] font-cinzel uppercase tracking-widest">Époque</h3>
            <p className="text-amber-800 font-bold text-base md:text-xl">{relic.century}</p>
          </div>
        </div>

        <p className="text-stone-800 text-lg md:text-2xl leading-relaxed italic font-serif border-l-4 border-amber-400 pl-8 py-3">
          {relic.description}
        </p>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-stone-400">
            <div className="w-12 h-12 border-3 border-amber-100 border-t-amber-600 rounded-full animate-spin mb-8"></div>
            <p className="font-cinzel text-xs tracking-[0.5em] uppercase animate-pulse">Déploiement des archives millénaires...</p>
          </div>
        ) : history && (
          <div className="space-y-16 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <section>
              <h3 className="text-stone-900 font-cinzel text-sm border-b border-stone-200 pb-4 mb-8 tracking-[0.3em] uppercase flex items-center justify-between font-bold">
                Chronique Historique
                <svg className="w-5 h-5 text-stone-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
              </h3>
              <p className="text-stone-800 leading-relaxed text-lg md:text-xl font-serif first-letter:text-5xl first-letter:font-cinzel first-letter:mr-4 first-letter:float-left first-letter:text-amber-700 first-letter:leading-none">{history.history}</p>
            </section>

            <section className="bg-amber-50/90 p-10 rounded-[2.5rem] border border-amber-100 shadow-lg relative overflow-hidden">
               <div className="absolute top-0 right-0 p-4 text-amber-200 text-6xl opacity-30 font-cinzel select-none">✨</div>
              <h4 className="text-amber-900 font-cinzel text-xs uppercase tracking-[0.3em] mb-6 flex items-center gap-3 font-bold">
                Miracles & Intercessions
              </h4>
              <p className="text-stone-700 italic text-base md:text-lg leading-relaxed font-serif relative z-10">"{history.miracles}"</p>
            </section>

            <section className="pt-10 border-t border-stone-100">
              <h3 className="text-stone-400 text-[10px] font-cinzel uppercase tracking-[0.4em] mb-8">Pèlerinage & Informations Pratiques</h3>
              <div className="text-stone-600 text-sm md:text-base leading-relaxed italic bg-stone-100/60 p-8 rounded-3xl border border-stone-200 shadow-inner">
                {history.pilgrimageInfo}
              </div>
            </section>

            <button 
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-6 border-2 border-dashed border-stone-200 rounded-3xl text-stone-400 font-cinzel text-xs tracking-widest hover:border-amber-400 hover:text-amber-600 hover:bg-amber-50/30 transition-all flex items-center justify-center gap-4 bg-white shadow-sm mb-12"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /></svg>
              ENRICHIR LA GALERIE DU SANCTUAIRE
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RelicDetail;