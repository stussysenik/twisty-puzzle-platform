import type { Vec3 } from "./types";

export function vec(x: number, y: number, z: number): Vec3 {
  return { x, y, z };
}

export function add(a: Vec3, b: Vec3): Vec3 {
  return vec(a.x + b.x, a.y + b.y, a.z + b.z);
}

export function sub(a: Vec3, b: Vec3): Vec3 {
  return vec(a.x - b.x, a.y - b.y, a.z - b.z);
}

export function scale(v: Vec3, k: number): Vec3 {
  return vec(v.x * k, v.y * k, v.z * k);
}

export function dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

export function cross(a: Vec3, b: Vec3): Vec3 {
  return vec(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
}

export function length(v: Vec3): number {
  return Math.sqrt(dot(v, v));
}

export function normalize(v: Vec3): Vec3 {
  const magnitude = length(v);
  if (magnitude === 0) {
    return vec(0, 0, 0);
  }
  return scale(v, 1 / magnitude);
}

export function rotate(v: Vec3, axis: Vec3, angle: number): Vec3 {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const k = cross(axis, v);
  const kd = dot(axis, v) * (1 - cos);
  return vec(
    v.x * cos + k.x * sin + axis.x * kd,
    v.y * cos + k.y * sin + axis.y * kd,
    v.z * cos + k.z * sin + axis.z * kd
  );
}

export function distance(a: Vec3, b: Vec3): number {
  return length(sub(a, b));
}

export function lerp(a: Vec3, b: Vec3, t: number): Vec3 {
  return add(scale(a, 1 - t), scale(b, t));
}

export function round(value: number, digits = 4): number {
  const factor = 10 ** digits;
  const rounded = Math.round(value * factor) / factor;
  return rounded === 0 ? 0 : rounded;
}

export function quantize(v: Vec3): Vec3 {
  return vec(round(v.x), round(v.y), round(v.z));
}

export function vecKey(v: Vec3): string {
  const q = quantize(v);
  return `${q.x},${q.y},${q.z}`;
}
