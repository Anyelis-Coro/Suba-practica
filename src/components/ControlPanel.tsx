import { Plus, Play, Pause, Trash2, MapPin } from 'lucide-react';
import { Route, Vehicle } from '../types/vehicle';

interface ControlPanelProps {
  routes: Route[];
  vehicles: Vehicle[];
  isSimulating: boolean;
  onAddRoute: () => void;
  onRemoveRoute: (routeId: string) => void;
  onToggleSimulation: () => void;
  onSpeedChange: (vehicleId: string, speed: number) => void;
}

const ControlPanel = ({
  routes,
  vehicles,
  isSimulating,
  onAddRoute,
  onRemoveRoute,
  onToggleSimulation,
  onSpeedChange,
}: ControlPanelProps) => {
  const formatETA = (eta: Date) => {
    const diff = eta.getTime() - Date.now();
    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    return `${minutes}m ${seconds}s`;
  };

  return (
    <div className="bg-white shadow-lg rounded-lg p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Control Panel</h2>
        <button
          onClick={onToggleSimulation}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
            isSimulating
              ? 'bg-red-500 hover:bg-red-600 text-white'
              : 'bg-green-500 hover:bg-green-600 text-white'
          }`}
        >
          {isSimulating ? (
            <>
              <Pause size={20} />
              Pause
            </>
          ) : (
            <>
              <Play size={20} />
              Start
            </>
          )}
        </button>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-700">Routes</h3>
          <button
            onClick={onAddRoute}
            className="flex items-center gap-2 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
          >
            <Plus size={18} />
            Add Route
          </button>
        </div>

        <div className="space-y-3">
          {routes.map((route) => {
            const routeVehicles = vehicles.filter((v) => v.routeId === route.id);
            return (
              <div
                key={route.id}
                className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: route.color }}
                    />
                    <h4 className="font-semibold text-gray-800">{route.name}</h4>
                  </div>
                  <button
                    onClick={() => onRemoveRoute(route.id)}
                    className="text-red-500 hover:text-red-700 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <div className="text-sm text-gray-600 space-y-1">
                  <div className="flex items-center gap-2">
                    <MapPin size={14} />
                    <span>
                      {route.distance > 0
                        ? `${route.distance.toFixed(2)} km`
                        : 'Calculating...'}
                    </span>
                  </div>
                  {route.duration > 0 && (
                    <div className="text-xs">
                      Duration: {Math.floor(route.duration / 60)} min
                    </div>
                  )}
                </div>

                {routeVehicles.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-200 space-y-3">
                    {routeVehicles.map((vehicle) => (
                      <div key={vehicle.id} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-700">
                            {vehicle.name}
                          </span>
                          <span
                            className={`text-xs px-2 py-1 rounded-full ${
                              vehicle.status === 'moving'
                                ? 'bg-green-100 text-green-700'
                                : vehicle.status === 'stopped'
                                ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {vehicle.status}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-xs text-gray-600">
                            <span>Progress: {(vehicle.progress * 100).toFixed(1)}%</span>
                            {vehicle.status === 'moving' && (
                              <span>ETA: {formatETA(vehicle.eta)}</span>
                            )}
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="h-2 rounded-full transition-all duration-300"
                              style={{
                                width: `${vehicle.progress * 100}%`,
                                backgroundColor: vehicle.color,
                              }}
                            />
                          </div>

                          <div className="flex items-center gap-2 mt-2">
                            <label className="text-xs text-gray-600">Speed:</label>
                            <input
                              type="range"
                              min="20"
                              max="120"
                              step="10"
                              value={vehicle.speed}
                              onChange={(e) =>
                                onSpeedChange(vehicle.id, Number(e.target.value))
                              }
                              className="flex-1"
                            />
                            <span className="text-xs font-medium text-gray-700 w-12">
                              {vehicle.speed} km/h
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {routes.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <MapPin size={48} className="mx-auto mb-2 opacity-50" />
            <p>No routes yet. Add a route to start!</p>
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-gray-200">
        <div className="text-sm text-gray-600 space-y-1">
          <div className="flex justify-between">
            <span>Total Routes:</span>
            <span className="font-semibold">{routes.length}</span>
          </div>
          <div className="flex justify-between">
            <span>Active Vehicles:</span>
            <span className="font-semibold">
              {vehicles.filter((v) => v.status === 'moving').length}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;
