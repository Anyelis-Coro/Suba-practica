import { useState, useEffect, useCallback, useRef } from 'react';
import { Route, Vehicle } from '../types/vehicle';
import {
  findCurrentSegment,
  interpolatePosition,
  calculateETA,
} from '../utils/routeCalculator';

export const useVehicleSimulation = (routes: Route[]) => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const animationFrameRef = useRef<number>();
  const lastUpdateRef = useRef<number>(Date.now());

  useEffect(() => {
    const newVehicles: Vehicle[] = routes
      .filter((route) => route.coordinates.length > 0)
      .map((route) => ({
        id: `vehicle-${route.id}`,
        routeId: route.id,
        name: `Vehicle ${route.name}`,
        currentPosition: route.start,
        progress: 0,
        speed: 60,
        eta: calculateETA(route.distance, 60, 0),
        status: 'stopped' as const,
        color: route.color,
      }));

    setVehicles((prev) => {
      const updated = [...prev];
      newVehicles.forEach((newVehicle) => {
        if (!updated.find((v) => v.id === newVehicle.id)) {
          updated.push(newVehicle);
        }
      });
      return updated.filter((v) =>
        routes.find((r) => r.id === v.routeId)
      );
    });
  }, [routes]);

  const updateVehiclePositions = useCallback(() => {
    const now = Date.now();
    const deltaTime = (now - lastUpdateRef.current) / 1000;
    lastUpdateRef.current = now;

    setVehicles((prevVehicles) =>
      prevVehicles.map((vehicle) => {
        if (vehicle.status !== 'moving' || vehicle.progress >= 1) {
          return vehicle;
        }

        const route = routes.find((r) => r.id === vehicle.routeId);
        if (!route || route.coordinates.length < 2) {
          return vehicle;
        }

        const distancePerSecond = vehicle.speed / 3.6;
        const progressIncrement =
          distancePerSecond / (route.distance * 1000) * deltaTime;
        const newProgress = Math.min(vehicle.progress + progressIncrement, 1);

        const { start, end, segmentProgress } = findCurrentSegment(
          route.coordinates,
          newProgress
        );
        const newPosition = interpolatePosition(start, end, segmentProgress);

        const newStatus = newProgress >= 1 ? 'arrived' : 'moving';
        const newEta =
          newStatus === 'moving'
            ? calculateETA(route.distance, vehicle.speed, newProgress)
            : vehicle.eta;

        return {
          ...vehicle,
          currentPosition: newPosition,
          progress: newProgress,
          status: newStatus,
          eta: newEta,
        };
      })
    );
  }, [routes]);

  useEffect(() => {
    if (!isSimulating) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      return;
    }

    const animate = () => {
      updateVehiclePositions();
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    lastUpdateRef.current = Date.now();
    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isSimulating, updateVehiclePositions]);

  const toggleSimulation = useCallback(() => {
    setIsSimulating((prev) => !prev);
    setVehicles((prev) =>
      prev.map((v) => ({
        ...v,
        status: !isSimulating ? 'moving' : 'stopped',
      }))
    );
  }, [isSimulating]);

  const updateVehicleSpeed = useCallback((vehicleId: string, speed: number) => {
    setVehicles((prev) =>
      prev.map((v) => {
        if (v.id !== vehicleId) return v;
        const route = routes.find((r) => r.id === v.routeId);
        if (!route) return v;
        return {
          ...v,
          speed,
          eta: calculateETA(route.distance, speed, v.progress),
        };
      })
    );
  }, [routes]);

  return {
    vehicles,
    isSimulating,
    toggleSimulation,
    updateVehicleSpeed,
  };
};
