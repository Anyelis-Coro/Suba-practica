import { useState, useCallback } from 'react';
import MapView from './components/MapView';
import ControlPanel from './components/ControlPanel';
import { Route } from './types/vehicle';
import { useVehicleSimulation } from './hooks/useVehicleSimulation';

const COLORS = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'];

const PRESET_LOCATIONS: Array<{ start: [number, number]; end: [number, number]; name: string }> = [
  {
    start: [40.4168, -3.7038],
    end: [40.4378, -3.6795],
    name: 'Route 1',
  },
  {
    start: [40.4200, -3.7100],
    end: [40.4100, -3.6900],
    name: 'Route 2',
  },
  {
    start: [40.4300, -3.7200],
    end: [40.4000, -3.6850],
    name: 'Route 3',
  },
];

function App() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const { vehicles, isSimulating, toggleSimulation, updateVehicleSpeed } =
    useVehicleSimulation(routes);

  const handleAddRoute = useCallback(() => {
    const presetIndex = routes.length % PRESET_LOCATIONS.length;
    const preset = PRESET_LOCATIONS[presetIndex];
    const colorIndex = routes.length % COLORS.length;

    const newRoute: Route = {
      id: `route-${Date.now()}`,
      name: preset.name,
      start: preset.start,
      end: preset.end,
      color: COLORS[colorIndex],
      distance: 0,
      duration: 0,
      coordinates: [],
    };

    setRoutes((prev) => [...prev, newRoute]);
  }, [routes.length]);

  const handleRemoveRoute = useCallback((routeId: string) => {
    setRoutes((prev) => prev.filter((r) => r.id !== routeId));
  }, []);

  const handleRouteCalculated = useCallback(
    (routeId: string, coordinates: [number, number][], distance: number, duration: number) => {
      setRoutes((prev) =>
        prev.map((route) =>
          route.id === routeId
            ? { ...route, coordinates, distance, duration }
            : route
        )
      );
    },
    []
  );

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <h1 className="text-3xl font-bold text-gray-800">
            Real-Time Vehicle Tracking System
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Live route simulation with dynamic vehicle movement
          </p>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 relative">
          <MapView
            routes={routes}
            vehicles={vehicles}
            onRouteCalculated={handleRouteCalculated}
          />
        </div>

        <div className="w-96 overflow-y-auto bg-gray-50 border-l border-gray-200">
          <div className="p-4">
            <ControlPanel
              routes={routes}
              vehicles={vehicles}
              isSimulating={isSimulating}
              onAddRoute={handleAddRoute}
              onRemoveRoute={handleRemoveRoute}
              onToggleSimulation={toggleSimulation}
              onSpeedChange={updateVehicleSpeed}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
