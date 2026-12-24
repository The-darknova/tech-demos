// Island sandbox sketch: terrain, ocean, wind, grass, day/night, and HUD messages.
import {
	defineSketch,
	emptyTimeOfDay,
	timeOfDay,
	vec3,
	type PerspectiveCamera,
} from '@null3d/engine';
import { createFlyControls, createOrbitControls } from '@null3d/controls';
import { createGrass, swayDistanceFor } from '@null3d/grass';
import { createTerrain, terrainTextures } from '@null3d/terrain';
import { createOcean, OCEAN_BANDS, type Ocean, type OceanBand } from '@null3d/water';
import { createWind } from '@null3d/wind';
import {
	DEFAULT_SETTINGS,
	backendLabel,
	type CameraPreset,
	type GrassDensity,
	type SandboxSettings,
} from './messages';
import { TERRAIN_SIZE, grassMask, islandHeight, islandSplat } from './island';

const PATH = { heading: -1.35 };
const GRASS_PRESET: Record<GrassDensity, 'low' | 'medium' | 'high'> = {
	low: 'low',
	medium: 'medium',
	high: 'high',
};

const CAMERA_PRESETS: Record<
	CameraPreset,
	{ position: [number, number, number]; target: [number, number, number] }
> = {
	overview: { position: [88, 46, 108], target: [0, 5, 0] },
	shoreline: { position: [18, 3.4, 126], target: [4, 1.8, 74] },
	grass: { position: [-44, 8.2, -6], target: [-52, 5.6, -20] },
};

function oceanBands(chop: number, wind: number): OceanBand[] {
	const chopScale = 0.12 + chop * 1.55;
	const windScale = 0.25 + wind / 6;
	return OCEAN_BANDS.map((band, index) => ({
		...band,
		height: band.height * (index === OCEAN_BANDS.length - 1 ? chopScale : 0.35 + chop * 0.7),
		wind: Math.max(0.2, band.wind * windScale),
	}));
}

function applyCameraPreset(
	camera: PerspectiveCamera,
	controls: ReturnType<typeof createOrbitControls>,
	preset: CameraPreset,
): void {
	const view = CAMERA_PRESETS[preset];
	controls.stop();
	controls.target[0] = view.target[0];
	controls.target[1] = view.target[1];
	controls.target[2] = view.target[2];
	camera.setPosition(...view.position);
	camera.lookAt(...view.target);
	controls.update(0);
	controls.saveState();
}

export default defineSketch(async (ctx) => {
	const { scene, assets, geometry, materials, post, quality, page, debug, time } = ctx;
	const settings: SandboxSettings = { ...DEFAULT_SETTINGS };
	const day = emptyTimeOfDay();
	timeOfDay(settings.hour, PATH, day);

	scene.setBackground({ sky: { ...day.sky, cloudCoverage: 0.28 } }, { intensity: day.skyIntensity });
	const environment = await assets.skyEnvironment();
	scene.setEnvironment(environment, { intensity: day.skyIntensity });
	scene.setFog({ color: day.fog.color, density: 0.0014, sunGlow: day.fog.sunGlow });
	post.set({
		exposure: day.exposure,
		bloom: { intensity: 0.12, threshold: 1 },
		vignette: {},
	});

	const sun = scene.createDirectionalLight({
		...day.light,
		castShadows: true,
		shadow: { distance: 140 },
	});
	const fill = scene.createAmbientLight(day.ambient);

	const camera = scene.createPerspectiveCamera({
		fov: 52,
		near: 0.2,
		far: 3500,
		position: CAMERA_PRESETS.overview.position,
		target: CAMERA_PRESETS.overview.target,
	});
	scene.setActiveCamera(camera);

	const orbit = createOrbitControls(ctx, camera, {
		target: CAMERA_PRESETS.overview.target,
		enableDamping: true,
		minDistance: 4,
		maxDistance: 240,
		maxPolarAngle: Math.PI * 0.49,
		autoRotate: settings.autoSpin,
		autoRotateSpeed: 0.55,
	});
	const fly = createFlyControls(ctx, camera, {
		enabled: false,
		movementSpeed: 28,
		dragToLook: true,
	});

	const layers = terrainTextures(ctx.textures, { size: 128, seed: 11 });
	const terrain = createTerrain(ctx, {
		size: TERRAIN_SIZE,
		height: islandHeight,
		resolution: 160,
		splat: islandSplat,
		layers: [
			{ map: layers.grass, tile: 6, roughness: 1, heightFrom: 'alpha' },
			{ map: layers.soil, tile: 10, roughness: 1, heightFrom: 'alpha' },
			{ map: layers.rock, tile: 7, roughness: 0.85, heightFrom: 'alpha' },
			{ map: layers.snow, tile: 12, roughness: 0.9, heightFrom: 'alpha' },
		],
		maxLevel: 5,
		camera,
		steepFaces: true,
	});

	const eye = vec3.create();
	camera.getWorldPosition(eye);
	terrain.update(eye);
	await terrain.ready;

	const rock = geometry.sphere({ radius: 1, widthSegments: 7, heightSegments: 5 });
	const stone = materials.standard({ color: '#6d6559', roughness: 0.95, flatShading: true });
	const boulderCount = 48;
	const boulders = scene.createInstances(rock, boulderCount, {
		material: stone,
		castShadows: true,
		receiveShadows: true,
	});
	for (let i = 0; i < boulderCount; i++) {
		const a = (i / boulderCount) * Math.PI * 2 + i * 0.17;
		const r = 38 + (i % 7) * 6.5;
		const x = Math.cos(a) * r;
		const z = Math.sin(a) * r * 0.86;
		const y = islandHeight(x, z);
		const s = 0.45 + (i % 5) * 0.18;
		boulders.positions.set([x, y + s * 0.35, z], i * 3);
		boulders.scales.set([s * 1.3, s * 0.7, s], i * 3);
	}
	boulders.markDirty();

	const wind = createWind(ctx, { camera, box: 140 });
	wind.setBase(settings.wind, 0.7);

	let ocean: Ocean = createOcean(ctx, {
		camera,
		level: settings.waterLevel,
		bands: oceanBands(settings.chop, settings.wind),
		segments: 96,
		reach: 1600,
	});

	let grass = await createGrass(ctx, {
		height: islandHeight,
		area: { x: 0, z: 0, size: 156 },
		count: 12000,
		seed: 19,
		wind: wind.field,
		camera,
		swayDistance: swayDistanceFor(quality.preset),
		mask: grassMask(3.2),
		maxSlope: 0.48,
		color: '#4f8a28',
		compute: false,
		blade: { widthAt: (t) => 0.04 * Math.sqrt(Math.max(0, 1 - t * t)), fold: 18 },
	});
	grass.fit(GRASS_PRESET[settings.grass]);

	const applyTime = (hour: number) => {
		timeOfDay(hour, PATH, day);
		scene.setBackground({ sky: { ...day.sky, cloudCoverage: 0.28 } }, { intensity: day.skyIntensity });
		scene.setEnvironment(environment, { intensity: day.skyIntensity });
		sun.setDirection(...day.light.direction);
		sun.setColor(day.light.color);
		sun.setIntensity(day.light.intensity);
		fill.setColor(day.ambient.color);
		const night = hour < 6.2 || hour > 19.2;
		fill.setIntensity(night ? Math.max(day.ambient.intensity, 0.38) : day.ambient.intensity);
		scene.setEnvironment(environment, { intensity: night ? Math.max(day.skyIntensity, 0.28) : day.skyIntensity });
		scene.setFog({ color: day.fog.color, density: 0.0014, sunGlow: day.fog.sunGlow });
		post.set({ exposure: day.exposure * (night ? 1.9 : 1) });
	};

	let oceanTimer: ReturnType<typeof setTimeout> | undefined;
	const rebuildOcean = () => {
		ocean.destroy();
		ocean = createOcean(ctx, {
			camera,
			level: settings.waterLevel,
			bands: oceanBands(settings.chop, settings.wind),
			segments: 96,
			reach: 1600,
		});
	};
	const scheduleOcean = () => {
		if (oceanTimer) clearTimeout(oceanTimer);
		oceanTimer = setTimeout(() => {
			oceanTimer = undefined;
			rebuildOcean();
		}, 80);
	};

	const applyGrass = async (density: GrassDensity) => {
		settings.grass = density;
		grass.fit(GRASS_PRESET[density]);
		grass.setSwayDistance(swayDistanceFor(GRASS_PRESET[density]));
		await quality.setPreset(GRASS_PRESET[density]);
	};

	const applyCameraMode = () => {
		const flying = settings.cameraMode === 'fly';
		orbit.enabled = !flying;
		fly.enabled = flying;
		orbit.autoRotate = !flying && settings.autoSpin;
	};

	page.onMessage((name, data) => {
		if (name !== 'settings') return;
		const next = data as Partial<SandboxSettings>;
		if (typeof next.hour === 'number') {
			settings.hour = next.hour;
			applyTime(settings.hour);
		}
		if (typeof next.wind === 'number') {
			settings.wind = next.wind;
			wind.setBase(settings.wind, 0.7);
			scheduleOcean();
		}
		if (typeof next.waterLevel === 'number' || typeof next.chop === 'number') {
			if (typeof next.waterLevel === 'number') settings.waterLevel = next.waterLevel;
			if (typeof next.chop === 'number') settings.chop = next.chop;
			scheduleOcean();
		}
		if (next.cameraPreset) {
			settings.cameraPreset = next.cameraPreset;
			settings.cameraMode = 'orbit';
			applyCameraMode();
			applyCameraPreset(camera, orbit, settings.cameraPreset);
		}
		if (typeof next.autoSpin === 'boolean') {
			settings.autoSpin = next.autoSpin;
			orbit.autoRotate = settings.cameraMode === 'orbit' && settings.autoSpin;
		}
		if (next.cameraMode) {
			settings.cameraMode = next.cameraMode;
			applyCameraMode();
		}
		if (next.grass) void applyGrass(next.grass);
	});

	applyTime(settings.hour);
	page.post('ready', {
		backend: backendLabel(ctx.engine.capabilities.tier),
		tier: ctx.engine.capabilities.tier,
		webgpu: ctx.engine.capabilities.tier !== 'webgl2',
	});

	let lastStats = 0;
	let fpsFrames = 0;
	let fpsClock = Date.now();
	let lastFrameAt = Date.now();
	let measuredFps = 0;
	let measuredFrameMs = 0;
	const stats = {
		fps: 0,
		frameMs: 0,
		gpuMs: null as number | null,
		backend: backendLabel(ctx.engine.capabilities.tier),
		preset: quality.preset,
		triangles: 0,
		objects: 0,
		drawCalls: 0,
	};

	return {
		onUpdate(dt) {
			if (settings.cameraMode === 'fly') fly.update(dt);
			else orbit.update(dt);
			camera.getWorldPosition(eye);
			terrain.update(eye);
			wind.update();
			grass.setWindLayer(wind.field);
			ocean.update();

			const wallNow = Date.now();
			const frameDelta = wallNow - lastFrameAt;
			lastFrameAt = wallNow;
			if (frameDelta > 0 && frameDelta < 30000) measuredFrameMs = frameDelta;
			fpsFrames += 1;
			const fpsElapsed = (wallNow - fpsClock) / 1000;
			if (fpsElapsed >= 0.5) {
				measuredFps = fpsFrames / fpsElapsed;
				fpsFrames = 0;
				fpsClock = wallNow;
			}

			if (wallNow - lastStats > 250) {
				lastStats = wallNow;
				const frame = debug.frameStats();
				const engineFps = frame.presentedFps || frame.completedFps || 0;
				stats.fps = measuredFps > 0 ? measuredFps : engineFps;
				stats.frameMs =
					measuredFrameMs > 0
						? measuredFrameMs
						: measuredFps > 0
							? 1000 / measuredFps
							: frame.cpuMs;
				stats.gpuMs = frame.gpuMs;
				stats.backend = backendLabel(frame.tier);
				stats.preset = frame.preset;
				stats.triangles = frame.triangles;
				stats.objects = frame.objects;
				stats.drawCalls = frame.drawCalls;
				page.post('stats', { ...stats });
			}
		},
		onDestroy() {
			if (oceanTimer) clearTimeout(oceanTimer);
			ocean.destroy();
		},
	};
});
