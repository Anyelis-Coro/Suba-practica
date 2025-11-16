import { Route } from '../types/vehicle';

export const calculateDistance = (coords: [number, number][]): number => {
  let distance = 0;
  for (let i = 0; i < coords.length - 1; i++) {
    distance += getDistanceBetweenPoints(coords[i], coords[i + 1]);
  }
  return distance;
};

export const getDistanceBetweenPoints = (
  point1: [number, number],
  point2: [number, number]
): number => {
  const R = 6371e3;
  const φ1 = (point1[0] * Math.PI) / 180;
  const φ2 = (point2[0] * Math.PI) / 180;
  const Δφ = ((point2[0] - point1[0]) * Math.PI) / 180;
  const Δλ = ((point2[1] - point1[1]) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

export const interpolatePosition = (
  start: [number, number],
  end: [number, number],
  fraction: number
): [number, number] => {
  const lat = start[0] + (end[0] - start[0]) * fraction;
  const lng = start[1] + (end[1] - start[1]) * fraction;
  return [lat, lng];
};

export const findCurrentSegment = (
  coords: [number, number][],
  progress: number
): { start: [number, number]; end: [number, number]; segmentProgress: number } => {
  const totalSegments = coords.length - 1;
  const segmentIndex = Math.min(
    Math.floor(progress * totalSegments),
    totalSegments - 1
  );
  const segmentProgress =
    (progress * totalSegments - segmentIndex);

  return {
    start: coords[segmentIndex],
    end: coords[segmentIndex + 1],
    segmentProgress,
  };
};

export const calculateETA = (
  distance: number,
  speed: number,
  progress: number
): Date => {
  const remainingDistance = distance * (1 - progress);
  const remainingTime = (remainingDistance / speed) * 3600;
  return new Date(Date.now() + remainingTime * 1000);
};
