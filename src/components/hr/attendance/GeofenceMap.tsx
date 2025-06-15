
import { useRef, useEffect } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { GeofenceLocation } from './geofencing/types';
import type { Feature, Polygon } from 'geojson';

interface GeofenceMapProps {
  mapboxToken: string;
  locations: GeofenceLocation[];
  newLocationCoords: { latitude: number; longitude: number } | null;
  newLocationRadius: number;
  onMapClick: (coords: { latitude: number; longitude: number }) => void;
}

// Helper to create a circle polygon
function createGeoJSONCircle(center: [number, number], radiusInMeters: number, points = 64): Feature<Polygon> {
    const coords = {
        latitude: center[1],
        longitude: center[0]
    };

    const km = radiusInMeters / 1000;
    const distanceX = km / (111.320 * Math.cos(coords.latitude * Math.PI / 180));
    const distanceY = km / 110.574;

    let theta, x, y;
    const ret: [number, number][] = [];
    for (let i = 0; i < points; i++) {
        theta = (i / points) * (2 * Math.PI);
        x = distanceX * Math.cos(theta);
        y = distanceY * Math.sin(theta);
        ret.push([coords.longitude + x, coords.latitude + y]);
    }
    ret.push(ret[0]);

    return {
        type: "Feature",
        geometry: {
            type: "Polygon",
            coordinates: [ret]
        },
        properties: {}
    };
};

export const GeofenceMap = ({
  mapboxToken,
  locations,
  newLocationCoords,
  newLocationRadius,
  onMapClick
}: GeofenceMapProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const marker = useRef<mapboxgl.Marker | null>(null);

  useEffect(() => {
    if (map.current || !mapContainer.current || !mapboxToken) return;

    mapboxgl.accessToken = mapboxToken;
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v11',
      center: [101.6869, 3.1390], // Default to Kuala Lumpur
      zoom: 10
    });

    map.current.on('click', (e) => {
      const { lng, lat } = e.lngLat;
      onMapClick({ latitude: lat, longitude: lng });
    });
    
    // Ensure map style is loaded before adding layers
    map.current.on('load', () => {
      map.current?.resize(); // Recalculate map size
    });

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, [mapboxToken, onMapClick]);

  useEffect(() => {
    if (!map.current?.isStyleLoaded()) return;

    const mapInstance = map.current;
    
    // Cleanup previous layers and sources
    const style = mapInstance.getStyle();
    if(style.layers){
        style.layers.forEach(layer => {
            if (layer.id.startsWith('geofence-') || layer.id.startsWith('new-location-')) {
                if (mapInstance.getLayer(layer.id)) mapInstance.removeLayer(layer.id);
            }
        });
    }
    if(style.sources){
        Object.keys(style.sources).forEach(sourceId => {
           if (sourceId.startsWith('geofence-') || sourceId.startsWith('new-location-')) {
             if (mapInstance.getSource(sourceId)) mapInstance.removeSource(sourceId);
           }
        });
    }
    if (marker.current) {
        marker.current.remove();
        marker.current = null;
    }

    // Draw existing locations
    locations.forEach(loc => {
      if (!loc.isActive) return;
      const sourceId = `geofence-source-${loc.id}`;
      const layerId = `geofence-layer-${loc.id}`;
      const circle = createGeoJSONCircle([loc.longitude, loc.latitude], loc.radius);
      
      mapInstance.addSource(sourceId, { type: 'geojson', data: circle });
      mapInstance.addLayer({
        id: layerId,
        type: 'fill',
        source: sourceId,
        paint: {
          'fill-color': '#007cbf',
          'fill-opacity': 0.3
        }
      });
    });

    // Draw new location pin and radius
    if (newLocationCoords) {
      marker.current = new mapboxgl.Marker()
        .setLngLat([newLocationCoords.longitude, newLocationCoords.latitude])
        .addTo(mapInstance);
      
      const sourceId = 'new-location-source';
      const layerId = 'new-location-layer';

      const circle = createGeoJSONCircle([newLocationCoords.longitude, newLocationCoords.latitude], newLocationRadius);
      
      mapInstance.addSource(sourceId, { type: 'geojson', data: circle });
      mapInstance.addLayer({
        id: layerId,
        type: 'fill',
        source: sourceId,
        paint: {
          'fill-color': '#fbb03b',
          'fill-opacity': 0.5
        }
      });

      mapInstance.flyTo({
        center: [newLocationCoords.longitude, newLocationCoords.latitude],
        zoom: 15
      });
    }
  }, [locations, newLocationCoords, newLocationRadius]);

  return <div ref={mapContainer} className="h-64 w-full rounded-lg" />;
};
