import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-routing-machine';
import 'leaflet-routing-machine/dist/leaflet-routing-machine.css';
import { Route, Vehicle } from '../types/vehicle';

interface MapViewProps {
  routes: Route[];
  vehicles: Vehicle[];
  onRouteCalculated: (routeId: string, coordinates: [number, number][], distance: number, duration: number) => void;
}

const MapView = ({ routes, vehicles, onRouteCalculated }: MapViewProps) => {
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const routingControlsRef = useRef<Map<string, L.Routing.Control>>(new Map());

  useEffect(() => {
    if (!mapRef.current) {
      mapRef.current = L.map('map').setView([40.4168, -3.7038], 13);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
      }).addTo(mapRef.current);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;

    routingControlsRef.current.forEach((control, id) => {
      if (!routes.find((r) => r.id === id)) {
        mapRef.current?.removeControl(control);
        routingControlsRef.current.delete(id);
      }
    });

    routes.forEach((route) => {
      if (!routingControlsRef.current.has(route.id)) {
        const control = L.Routing.control({
          waypoints: [
            L.latLng(route.start[0], route.start[1]),
            L.latLng(route.end[0], route.end[1]),
          ],
          lineOptions: {
            styles: [{ color: route.color, weight: 4, opacity: 0.7 }],
            extendToWaypoints: true,
            missingRouteTolerance: 0
          },
          show: false,
          addWaypoints: false,
          routeWhileDragging: false,
          draggableWaypoints: false,
          fitSelectedRoutes: true,
          showAlternatives: false,
        }).addTo(mapRef.current!);

        control.on('routesfound', (e) => {
          const foundRoute = e.routes[0];
          const coordinates: [number, number][] = foundRoute.coordinates.map(
            (coord: L.LatLng) => [coord.lat, coord.lng]
          );
          const distance = foundRoute.summary.totalDistance / 1000;
          const duration = foundRoute.summary.totalTime;

          onRouteCalculated(route.id, coordinates, distance, duration);
        });

        routingControlsRef.current.set(route.id, control);
      }
    });
  }, [routes, onRouteCalculated]);

  useEffect(() => {
    if (!mapRef.current) return;

    markersRef.current.forEach((marker, id) => {
      if (!vehicles.find((v) => v.id === id)) {
        mapRef.current?.removeLayer(marker);
        markersRef.current.delete(id);
      }
    });

    vehicles.forEach((vehicle) => {
      const iconHtml = `
        <div style="
          width: 32px;
          height: 32px;
          background-color: ${vehicle.color};
          border: 3px solid white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        ">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
            <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/>
          </svg>
        </div>
      `;

      const icon = L.divIcon({
        html: iconHtml,
        className: 'vehicle-marker',
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      if (markersRef.current.has(vehicle.id)) {
        const marker = markersRef.current.get(vehicle.id)!;
        marker.setLatLng(vehicle.currentPosition);
        marker.setIcon(icon);
      } else {
        const marker = L.marker(vehicle.currentPosition, { icon })
          .bindPopup(
            `<strong>${vehicle.name}</strong><br/>
             Estado: ${vehicle.status}<br/>
             Velocidad: ${vehicle.speed} km/h<br/>
             Progreso: ${(vehicle.progress * 100).toFixed(1)}%`
          )
          .addTo(mapRef.current!);

        markersRef.current.set(vehicle.id, marker);
      }
    });
  }, [vehicles]);

  return <div id="map" className="w-full h-full" />;
};

export default MapView;
