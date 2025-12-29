import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Relic } from '../types.ts';

interface FranceMapProps {
  relics: Relic[];
  onSelectRelic: (relic: Relic) => void;
  onSelectLocation: (relics: Relic[]) => void;
  selectedRelicId?: string;
}

const FranceMap: React.FC<FranceMapProps> = ({ relics, onSelectRelic, onSelectLocation, selectedRelicId }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);
  const markersLayer = useRef<L.LayerGroup | null>(null);

  const CATEGORY_COLORS: Record<string, string> = {
    'Apparition': '#0ea5e9',
    'Incorruptible': '#ea580c',
    'Discovery': '#10b981',
    'Major': '#b45309'
  };

  useEffect(() => {
    if (!mapContainerRef.current || mapInstance.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [46.603354, 1.888334],
      zoom: 6,
      zoomControl: false,
      scrollWheelZoom: true,
      attributionControl: false
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 19
    }).addTo(map);

    markersLayer.current = L.layerGroup().addTo(map);
    mapInstance.current = map;

    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });
    observer.observe(mapContainerRef.current);

    return () => {
      observer.disconnect();
      map.remove();
      mapInstance.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapInstance.current || !markersLayer.current) return;

    markersLayer.current.clearLayers();

    const grouped = relics.reduce((acc, relic) => {
      const key = `${relic.coordinates.lat},${relic.coordinates.lng}`;
      if (!acc[key]) acc[key] = [];
      acc[key].push(relic);
      return acc;
    }, {} as Record<string, Relic[]>);

    Object.values(grouped).forEach((locationRelics: Relic[]) => {
      const isSelected = locationRelics.some(r => r.id === selectedRelicId);
      const coords: [number, number] = [locationRelics[0].coordinates.lat, locationRelics[0].coordinates.lng];
      
      let icon: L.DivIcon;

      if (locationRelics.length > 1) {
        const colors = locationRelics.map(r => CATEGORY_COLORS[r.category] || '#b45309');
        const gradientParts = colors.map((c, i) => `${c} ${(i * 100) / colors.length}% ${((i + 1) * 100) / colors.length}%`);
        
        icon = L.divIcon({
          className: 'custom-div-icon',
          html: `
            <div style="
              width: ${isSelected ? '38px' : '30px'};
              height: ${isSelected ? '38px' : '30px'};
              background: conic-gradient(${gradientParts.join(', ')});
              border: 3px solid white;
              border-radius: 50%;
              box-shadow: 0 4px 15px rgba(0,0,0,0.4);
              transition: all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
              display: flex;
              align-items: center;
              justify-content: center;
              color: white;
              font-size: 11px;
              font-weight: 800;
              text-shadow: 0 1px 3px rgba(0,0,0,0.8);
            ">
              ${locationRelics.length}
            </div>
          `,
          iconSize: [isSelected ? 38 : 30, isSelected ? 38 : 30],
          iconAnchor: [isSelected ? 19 : 15, isSelected ? 19 : 15],
        });
      } else {
        const relic = locationRelics[0];
        const color = CATEGORY_COLORS[relic.category] || '#b45309';
        icon = L.divIcon({
          className: 'custom-div-icon',
          html: `
            <div style="
              width: ${isSelected ? '34px' : '24px'};
              height: ${isSelected ? '34px' : '24px'};
              background-color: ${color};
              border: 3px solid white;
              border-radius: 50%;
              box-shadow: 0 4px 10px rgba(0,0,0,0.3);
              transition: all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
            "></div>
          `,
          iconSize: [isSelected ? 34 : 24, isSelected ? 34 : 24],
          iconAnchor: [isSelected ? 17 : 12, isSelected ? 17 : 12],
        });
      }

      const marker = L.marker(coords, { icon });
      marker.on('click', () => onSelectLocation(locationRelics));

      marker.bindTooltip(`
        <div class="font-cinzel p-2 text-center">
          <div class="font-bold text-stone-900 mb-0.5">${locationRelics.length > 1 ? 'Lieu de Haute Dévotion' : locationRelics[0].name}</div>
          <div class="text-[9px] text-stone-500 uppercase tracking-widest">${locationRelics[0].city}</div>
        </div>
      `, { direction: 'top', offset: [0, -10], opacity: 0.95, className: 'relic-tooltip' });

      markersLayer.current?.addLayer(marker);
    });

    if (selectedRelicId && mapInstance.current) {
      const selected = relics.find(r => r.id === selectedRelicId);
      if (selected) {
        mapInstance.current.setView([selected.coordinates.lat, selected.coordinates.lng], 13, { animate: true });
      }
    }
  }, [relics, selectedRelicId]);

  return (
    <div className="w-full h-full bg-stone-200">
      <div ref={mapContainerRef} className="w-full h-full z-0" />
    </div>
  );
};

export default FranceMap;