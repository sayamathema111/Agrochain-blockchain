
import React, { useEffect, useRef } from 'react';
import { Activity, Organization } from '../types';

interface Props {
  activities: Activity[];
  organizations: Record<string, Organization>;
}

const TraceabilityMap: React.FC<Props> = ({ activities, organizations }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).L && mapRef.current && !leafletMap.current) {
      const L = (window as any).L;
      
      // Initialize map
      leafletMap.current = L.map(mapRef.current).setView([34.0522, -118.2437], 10);
      
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(leafletMap.current);
    }

    if (leafletMap.current) {
      const L = (window as any).L;
      
      // Clear existing layers except tile layer
      leafletMap.current.eachLayer((layer: any) => {
        if (!layer._url) leafletMap.current.removeLayer(layer);
      });

      const polylinePoints: [number, number][] = [];

      activities.forEach((act, idx) => {
        const org = organizations[act.organizationId];
        if (org) {
          const marker = L.marker([act.location.lat, act.location.lng])
            .addTo(leafletMap.current)
            .bindPopup(`<b>${act.type}</b><br>${org.name}<br>${new Date(act.startTime).toLocaleString()}`);
          
          if (idx === 0) marker.openPopup();
          polylinePoints.push([act.location.lat, act.location.lng]);
        }
      });

      if (polylinePoints.length > 1) {
        L.polyline(polylinePoints, { color: '#16a34a', weight: 4, dashArray: '5, 10' }).addTo(leafletMap.current);
        leafletMap.current.fitBounds(L.polyline(polylinePoints).getBounds(), { padding: [50, 50] });
      } else if (polylinePoints.length === 1) {
        leafletMap.current.setView(polylinePoints[0], 12);
      }
    }
  }, [activities, organizations]);

  return <div ref={mapRef} className="z-0 border border-gray-200 shadow-inner" />;
};

export default TraceabilityMap;
