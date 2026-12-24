export type CameraPreset = 'overview' | 'shoreline' | 'grass';
export type GrassDensity = 'low' | 'medium' | 'high';
export type CameraMode = 'orbit' | 'fly';

export type SandboxSettings = {
	hour: number;
	wind: number;
	waterLevel: number;
	chop: number;
	cameraPreset: CameraPreset;
	autoSpin: boolean;
	cameraMode: CameraMode;
	grass: GrassDensity;
};

export type SandboxStats = {
	fps: number;
	frameMs: number;
	gpuMs: number | null;
	backend: string;
	preset: string;
	triangles: number;
	objects: number;
	drawCalls: number;
};

export const DEFAULT_SETTINGS: SandboxSettings = {
	hour: 15.2,
	wind: 3.4,
	waterLevel: 0,
	chop: 1,
	cameraPreset: 'overview',
	autoSpin: true,
	cameraMode: 'orbit',
	grass: 'medium',
};

export function backendLabel(tier: string): string {
	if (tier === 'webgl2') return 'WebGL2';
	if (tier === 'webgpu-compat') return 'WebGPU compat';
	return 'WebGPU';
}
