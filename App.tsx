import React, { useState, useEffect } from 'react';
import { RELICS_DATA } from './constants.ts';
import { Relic } from './types.ts';
import FranceMap from './components/FranceMap.tsx';
import RelicDetail from './components/RelicDetail.tsx';

const STORAGE_KEY = 'reliquiae_gallia_custom_data';

const App: React.FC = () => {
  const [relics, setRelics] = useState<Relic[]>([]);
  const [selectedRelic, setSelectedRelic] = useState<Relic | null>(null);
  const [multipleChoiceRelics, setMultipleChoiceRelics] = useState<Relic[] | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const customData = JSON.parse(saved);
        const merged = RELICS_DATA.map(base => {
          const custom = customData.find((c: Relic) => c.id === base.id);
          return custom ? { ...base, imageUrl: custom.imageUrl } : base;
        });
        setRelics(merged);
      } catch (e) {
        setRelics(RELICS_DATA);
      }
    } else {
      setRelics(RELICS_DATA);
    }
  }, []);

  const handleUpdateImage = (relicId: string, newImageUrl: string) => {
    const updatedRelics = relics.map(r => 
      r.id === relicId ? { ...r, imageUrl: newImageUrl } : r
    );
    setRelics(updatedRelics);
    if (selectedRelic?.id === relicId) {
      setSelectedRelic({ ...selectedRelic, imageUrl: newImageUrl });
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRelics));
  };

  const handleSelectLocation = (locationRelics: Relic[]) => {
    if (locationRelics.length > 1) {
      setMultipleChoiceRelics(locationRelics);
      setSelectedRelic(null);
    } else {
      setSelectedRelic(locationRelics[0]);
      setMultipleChoiceRelics(null);
    }
  };

  const filteredRelics = relics.filter(relic => {
    const matchesSearch = 
      relic.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      relic.saint.toLowerCase().includes(searchQuery.toLowerCase()) ||
      relic.city.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !activeCategory || relic.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = [
    { id: 'Incorruptible', label: 'Incorruptibles', color: 'bg-orange-600' },
    { id: 'Apparition', label: 'Apparitions', color: 'bg-sky-500' },
    { id: 'Discovery', label: 'Sanctuaires', color: 'bg-emerald-500' },
  ];

  const showOverlay = selectedRelic || multipleChoiceRelics;

  return (
    <div className="flex flex-col h-screen w-screen bg-stone-50 overflow-hidden font-serif">
      {/* Header - Masqué sur mobile si une fiche est ouverte */}
      <header className={`bg-white border-b border-stone-200 px-4 py-3 flex-shrink-0 z-50 mobile-safe-top shadow-sm transition-transform duration-300 ${showOverlay ? 'max-md:-translate-y-full' : 'translate-y-0'}`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-stone-900 flex items-center justify-center rounded-xl shadow-md">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0012 9.75c-2.551 0-5.056.2-7.5.582V21M3 21h18" />
              </svg>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-cinzel font-bold text-stone-900 leading-none">Reliquiae Gallia</h1>
              <p className="text-[8px] text-stone-400 font-cinzel tracking-[0.3em] uppercase">Patrimoine Sacré</p>
            </div>
          </div>

          <div className="flex-1 max-w-md relative">
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-stone-100 border border-stone-200 rounded-xl text-sm focus:ring-2 focus:ring-amber-500/20 focus:bg-white outline-none transition-all"
            />
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 absolute left-3.5 top-2.5 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative overflow-hidden flex flex-col md:flex-row">
        {/* Map Container */}
        <div className="flex-1 relative z-0">
          <FranceMap 
            relics={filteredRelics} 
            onSelectRelic={(relic) => handleSelectLocation([relic])} 
            onSelectLocation={handleSelectLocation}
            selectedRelicId={selectedRelic?.id} 
          />
          
          {/* Quick Category Filters Overlay on Map */}
          {!showOverlay && (
            <div className="absolute top-4 left-4 right-4 md:right-auto md:w-auto overflow-x-auto no-scrollbar z-10 flex gap-2 pointer-events-auto">
              {categories.map(cat => (
                <button 
                  key={cat.id} 
                  onClick={() => setActiveCategory(activeCategory === cat.id ? null : cat.id)} 
                  className={`px-3 py-1.5 rounded-full text-[9px] font-cinzel font-bold tracking-widest transition-all border flex items-center gap-2 shadow-lg backdrop-blur-md ${activeCategory === cat.id ? 'bg-stone-900 text-white border-stone-900' : 'bg-white/90 text-stone-600 border-white'}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${cat.color}`}></span>
                  {cat.label.toUpperCase()}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Détails / Choix multiple - Full Screen Mobile Overlay */}
        <div className={`fixed inset-0 md:relative md:inset-auto z-[60] md:z-10 transition-all duration-500 ease-in-out ${showOverlay ? 'translate-y-0 md:translate-x-0' : 'translate-y-full md:translate-x-full md:hidden'}`}>
           <div className={`absolute inset-0 bg-black/40 md:hidden transition-opacity ${showOverlay ? 'opacity-100' : 'opacity-0'}`} onClick={() => { setSelectedRelic(null); setMultipleChoiceRelics(null); }}></div>
           
           <div className={`absolute bottom-0 md:relative md:bottom-auto w-full h-full md:w-[450px] lg:w-[550px] bg-white shadow-2xl flex flex-col transition-all overflow-hidden`}>
              
              {/* Selector View */}
              {multipleChoiceRelics && !selectedRelic && (
                <div className="flex-1 flex flex-col p-6 md:p-10 mobile-safe-top mobile-safe-bottom bg-white overflow-y-auto">
                  <div className="flex justify-between items-center mb-8">
                    <h2 className="text-2xl font-cinzel font-bold text-stone-900">Choix du Trésor</h2>
                    <button onClick={() => setMultipleChoiceRelics(null)} className="p-2 bg-stone-100 rounded-full text-stone-400 hover:text-stone-900 transition-colors">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                  <p className="text-stone-500 italic mb-10 border-l-3 border-amber-300 pl-6 font-serif text-lg leading-relaxed">
                    Ce lieu saint abrite plusieurs témoins de la foi. Lequel souhaitez-vous contempler ?
                  </p>
                  <div className="space-y-4">
                    {multipleChoiceRelics.map(relic => (
                      <button 
                        key={relic.id} 
                        onClick={() => setSelectedRelic(relic)}
                        className="w-full flex items-center gap-5 p-5 bg-stone-50 hover:bg-amber-50 rounded-3xl border border-stone-200 hover:border-amber-300 transition-all text-left group shadow-sm hover:shadow-md"
                      >
                        <div className="w-20 h-20 rounded-2xl overflow-hidden shadow-inner flex-shrink-0">
                          <img src={relic.imageUrl} className="w-full h-full object-cover transition-transform group-hover:scale-110" alt="" />
                        </div>
                        <div className="flex-1">
                          <p className="text-[10px] font-cinzel text-amber-600 font-bold uppercase tracking-widest leading-none mb-1.5">{relic.category}</p>
                          <h3 className="font-cinzel font-bold text-stone-900 group-hover:text-amber-900 text-lg leading-tight">{relic.name}</h3>
                          <p className="text-[10px] text-stone-400 mt-1 uppercase tracking-widest">{relic.saint}</p>
                        </div>
                        <svg className="w-5 h-5 text-stone-300 group-hover:text-amber-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Detail View */}
              {selectedRelic && (
                <RelicDetail 
                  relic={selectedRelic} 
                  onClose={() => { setSelectedRelic(null); setMultipleChoiceRelics(null); }} 
                  onUpdateImage={(url) => handleUpdateImage(selectedRelic.id, url)}
                  onSwitchRelic={setSelectedRelic}
                  showChoiceButton={multipleChoiceRelics !== null && multipleChoiceRelics.length > 1}
                  onShowChoice={() => setSelectedRelic(null)}
                />
              )}
           </div>
        </div>
      </main>
    </div>
  );
};

export default App;