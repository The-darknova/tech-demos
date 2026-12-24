/** Island height field and a few helpers shared by terrain, grass, and camera presets. */

export const TERRAIN_SIZE = 420;
export const ISLAND_RADIUS = 92;
export const DEFAULT_SEA_LEVEL = 0;

const hash = (x: number, y: number) => {
	let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
	h = Math.imul(h ^ (h >>> 13), 1274126177);
	return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const smooth = (t: number) => t * t * (3 - 2 * t);

function noise(x: number, y: number): number {
	const xi = Math.floor(x);
	const yi = Math.floor(y);
	const u = smooth(x - xi);
	const v = smooth(y - yi);
	const near = hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u;
	const far = hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u;
	return (near * (1 - v) + far * v) * 2 - 1;
}

function fbm(x: number, y: number, octaves: number): number {
	let sum = 0;
	let amplitude = 0.5;
	let scale = 1;
	for (let o = 0; o < octaves; o++) {
		sum += amplitude * noise(x * scale, y * scale);
		amplitude *= 0.5;
		scale *= 2;
	}
	return sum;
}

function saturate(t: number): number {
	return Math.min(1, Math.max(0, t));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
	const t = saturate((x - edge0) / (edge1 - edge0));
	return t * t * (3 - 2 * t);
}

/** Height of the island at a world point, in meters. Sea floor sits below zero. */
export function islandHeight(x: number, z: number): number {
	const r = Math.hypot(x, z);
	const land = 1 - smoothstep(ISLAND_RADIUS * 0.58, ISLAND_RADIUS, r);
	const hills =
		6.4 * fbm(x * 0.02, z * 0.02, 5) +
		2.1 * fbm(x * 0.06 + 8, z * 0.06, 3) +
		0.55 * Math.sin(x * 0.11 + z * 0.07);
	const ridge = 4.8 * Math.exp(-((x - 10) ** 2 + (z + 6) ** 2) / (2 * 26 * 26));
	const shore = smoothstep(ISLAND_RADIUS * 0.7, ISLAND_RADIUS * 0.98, r);
	const interior = 4.6 + hills + ridge;
	const beach = interior * (1 - shore * 0.97);
	const shelf = -7.5 - 2.4 * smoothstep(ISLAND_RADIUS, ISLAND_RADIUS + 70, r);
	return shelf * (1 - land) + beach * land;
}

export function islandSlope(x: number, z: number): number {
	const e = 1.2;
	const dx = islandHeight(x + e, z) - islandHeight(x - e, z);
	const dz = islandHeight(x, z + e) - islandHeight(x, z - e);
	return Math.hypot(dx, dz) / (2 * e);
}

export function grassMask(waterLevel: number) {
	return (x: number, z: number) => {
		const y = islandHeight(x, z);
		if (y < waterLevel + 0.7) return false;
		if (islandSlope(x, z) > 0.48) return false;
		return Math.hypot(x, z) < ISLAND_RADIUS * 0.9;
	};
}

/** Grass, soil, rock, snow weights for the terrain splat map. */
export function islandSplat(x: number, z: number, out: number[]): void {
	const y = islandHeight(x, z);
	const slope = islandSlope(x, z);
	const rock = smoothstep(0.32, 0.62, slope);
	const snow = smoothstep(9.1, 11.0, y) * (1 - rock);
	const soil = smoothstep(6.4, 9.4, y) * (1 - rock) * (1 - snow) * 0.85;
	const grass = Math.max(0, 1 - rock - snow - soil);
	out[0] = grass;
	out[1] = soil;
	out[2] = rock;
	out[3] = snow;
}
