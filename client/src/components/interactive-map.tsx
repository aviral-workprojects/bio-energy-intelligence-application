import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin } from "lucide-react";

interface WasteFacility {
  id: string;
  name: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
  facilityType: 'active' | 'potential';
  wasteTypes: string[];
  capacity?: string;
}

declare global {
  interface Window {
    L: any;
  }
}

export default function InteractiveMap() {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);

  // Get facilities data
  const { data: facilities } = useQuery<WasteFacility[]>({
    queryKey: ["/api/facilities"],
    retry: false,
  });

  // Load Leaflet dynamically
  useEffect(() => {
    const loadLeaflet = async () => {
      if (window.L) {
        setIsMapLoaded(true);
        return;
      }

      // Load Leaflet CSS
      const cssLink = document.createElement('link');
      cssLink.rel = 'stylesheet';
      cssLink.href = 'https://unpkg.com/leaflet@1.7.1/dist/leaflet.css';
      document.head.appendChild(cssLink);

      // Load Leaflet JS
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.7.1/dist/leaflet.js';
      script.onload = () => setIsMapLoaded(true);
      document.head.appendChild(script);
    };

    loadLeaflet();
  }, []);

  // Initialize map
  useEffect(() => {
    if (!isMapLoaded || !mapRef.current || mapInstanceRef.current) return;

    // Default to Mumbai coordinates
    const map = window.L.map(mapRef.current).setView([19.0760, 72.8777], 10);

    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [isMapLoaded]);

  // Add facility markers
  useEffect(() => {
    if (!mapInstanceRef.current || !facilities) return;

    // Clear existing markers
    mapInstanceRef.current.eachLayer((layer: any) => {
      if (layer instanceof window.L.Marker) {
        mapInstanceRef.current.removeLayer(layer);
      }
    });

    // Add facility markers
    facilities.forEach((facility) => {
      const icon = window.L.divIcon({
        html: `<div style="background-color: ${
          facility.facilityType === 'active' ? '#4A7C59' : '#d4af37'
        }; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white;"></div>`,
        className: 'custom-div-icon',
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });

      const marker = window.L.marker([facility.latitude, facility.longitude], { icon })
        .addTo(mapInstanceRef.current);

      const popupContent = `
        <div style="font-family: system-ui, sans-serif;">
          <h3 style="margin: 0 0 8px 0; font-size: 14px; font-weight: 600;">${facility.name}</h3>
          <p style="margin: 0 0 4px 0; font-size: 12px; color: #666;">${facility.city}, ${facility.state}</p>
          <p style="margin: 0 0 4px 0; font-size: 12px;">
            <strong>Type:</strong> ${facility.facilityType === 'active' ? 'Active Facility' : 'Potential Site'}
          </p>
          <p style="margin: 0 0 4px 0; font-size: 12px;">
            <strong>Waste Types:</strong> ${facility.wasteTypes.join(', ')}
          </p>
          ${facility.capacity ? `<p style="margin: 0; font-size: 12px;"><strong>Capacity:</strong> ${facility.capacity} tons/day</p>` : ''}
        </div>
      `;

      marker.bindPopup(popupContent);
    });

    // Fit map to show all markers if facilities exist
    if (facilities.length > 0) {
      const group = new window.L.featureGroup(
        facilities.map(facility => 
          window.L.marker([facility.latitude, facility.longitude])
        )
      );
      mapInstanceRef.current.fitBounds(group.getBounds().pad(0.1));
    }
  }, [facilities]);

  if (!isMapLoaded) {
    return (
      <Card className="bg-white border border-gray-100 shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Project Location</h3>
            <MapPin className="w-5 h-5 text-forest-500" />
          </div>
          <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-forest-200 border-t-forest-600 rounded-full animate-spin mx-auto mb-2"></div>
              <p className="text-sm text-gray-600">Loading map...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white border border-gray-100 shadow-sm">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Project Location</h3>
          <MapPin className="w-5 h-5 text-forest-500" />
        </div>
        <div ref={mapRef} className="h-64 rounded-lg"></div>
        <div className="mt-4 flex items-center justify-between text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-forest-500 rounded-full"></div>
            <span className="text-gray-600">Active Facilities</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-gold-500 rounded-full"></div>
            <span className="text-gray-600">Potential Sites</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
