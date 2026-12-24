import { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { Engine } from '@null3d/engine';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import {
	DEFAULT_SETTINGS,
	type CameraMode,
	type CameraPreset,
	type GrassDensity,
	type SandboxSettings,
	type SandboxStats,
} from './messages';

type ReadyInfo = { backend: string; tier: string; webgpu: boolean };

function sliderValue(value: number | readonly number[]): number {
	return typeof value === 'number' ? value : (value[0] ?? 0);
}

function formatHour(hour: number): string {
	const h = Math.floor(hour);
	const m = Math.round((hour - h) * 60);
	return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function Hud({ engine }: { engine: Engine }) {
	const [open, setOpen] = useState(true);
	const [settings, setSettings] = useState<SandboxSettings>(DEFAULT_SETTINGS);
	const [stats, setStats] = useState<SandboxStats | null>(null);
	const [ready, setReady] = useState<ReadyInfo | null>(null);

	useEffect(() => {
		return engine.onSketchMessage((name, data) => {
			if (name === 'stats') setStats(data as SandboxStats);
			if (name === 'ready') setReady(data as ReadyInfo);
		});
	}, [engine]);

	const send = (patch: Partial<SandboxSettings>) => {
		setSettings((prev) => {
			const next = { ...prev, ...patch };
			engine.postToSketch('settings', patch);
			return next;
		});
	};

	const fallback = ready ? !ready.webgpu : false;
	const backend = stats?.backend ?? ready?.backend ?? 'starting';

	const presets = useMemo(
		() =>
			[
				['dawn', 6.4],
				['noon', 12],
				['golden', 17.6],
				['night', 22.8],
			] as const,
		[],
	);

	return (
		<div className="pointer-events-none absolute inset-0 text-foreground">
			<div className="pointer-events-auto absolute top-3 left-3 flex items-center gap-2">
				<Button size="sm" variant="secondary" onClick={() => setOpen((v) => !v)}>
					{open ? 'Hide HUD' : 'Show HUD'}
				</Button>
				<Badge variant="secondary">{backend}</Badge>
			</div>

			{fallback ? (
				<div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-full border border-amber-400/40 bg-amber-950/70 px-3 py-1 text-xs text-amber-100 shadow">
					WebGPU is unavailable — WebGL2 fallback is active
				</div>
			) : null}

			{open ? (
				<Card className="pointer-events-auto absolute top-14 left-3 max-h-[calc(100vh-4.5rem)] w-[min(100%-1.5rem,22rem)] overflow-y-auto border-white/10 bg-background/80 shadow-xl backdrop-blur-md">
					<CardHeader className="pb-2">
						<CardTitle className="text-base">null3D Island Sandbox</CardTitle>
						<p className="text-xs text-muted-foreground">
							Terrain, ocean, wind grass, and day/night lighting in the browser.
						</p>
					</CardHeader>
					<CardContent className="space-y-3">
						<section className="space-y-2">
							<div className="flex items-center justify-between">
								<Label>Time of day</Label>
								<span className="text-xs tabular-nums text-muted-foreground">
									{formatHour(settings.hour)}
								</span>
							</div>
							<Slider
								min={5}
								max={22}
								step={0.1}
								value={[settings.hour]}
								onValueChange={(value) => send({ hour: sliderValue(value) })}
							/>
							<div className="flex flex-wrap gap-1.5">
								{presets.map(([id, hour]) => (
									<Button
										key={id}
										size="xs"
										variant={Math.abs(settings.hour - hour) < 0.15 ? 'default' : 'outline'}
										onClick={() => send({ hour })}
									>
										{id === 'golden' ? 'Golden hour' : id[0].toUpperCase() + id.slice(1)}
									</Button>
								))}
							</div>
						</section>

						<section className="space-y-2">
							<div className="flex items-center justify-between">
								<Label>Wind strength</Label>
								<span className="text-xs tabular-nums text-muted-foreground">
									{settings.wind.toFixed(1)} m/s
								</span>
							</div>
							<Slider
								min={0}
								max={10}
								step={0.1}
								value={[settings.wind]}
								onValueChange={(value) => send({ wind: sliderValue(value) })}
							/>
						</section>

						<section className="space-y-2">
							<div className="flex items-center justify-between">
								<Label>Water level</Label>
								<span className="text-xs tabular-nums text-muted-foreground">
									{settings.waterLevel.toFixed(1)} m
								</span>
							</div>
							<Slider
								min={-2.4}
								max={3.2}
								step={0.1}
								value={[settings.waterLevel]}
								onValueChange={(value) => send({ waterLevel: sliderValue(value) })}
							/>
							<div className="flex items-center justify-between">
								<Label>Wave chop</Label>
								<span className="text-xs tabular-nums text-muted-foreground">
									{settings.chop.toFixed(2)}
								</span>
							</div>
							<Slider
								min={0.15}
								max={2.2}
								step={0.05}
								value={[settings.chop]}
								onValueChange={(value) => send({ chop: sliderValue(value) })}
							/>
						</section>

						<Separator />

						<section className="space-y-2">
							<Label>Camera</Label>
							<div className="flex flex-wrap gap-1.5">
								{(
									[
										['overview', 'Overview'],
										['shoreline', 'Shoreline'],
										['grass', 'Low Grass'],
									] as const
								).map(([id, label]) => (
									<Button
										key={id}
										size="xs"
										variant={settings.cameraPreset === id && settings.cameraMode === 'orbit' ? 'default' : 'outline'}
										onClick={() => send({ cameraPreset: id as CameraPreset, cameraMode: 'orbit' })}
									>
										{label}
									</Button>
								))}
							</div>
							<div className="flex items-center justify-between gap-3">
								<Label htmlFor="spin">Orbit auto-spin</Label>
								<Switch
									id="spin"
									checked={settings.autoSpin}
									onCheckedChange={(checked) => send({ autoSpin: Boolean(checked) })}
								/>
							</div>
							<div className="flex items-center justify-between gap-3">
								<Label htmlFor="fly">Fly camera (WASD)</Label>
								<Switch
									id="fly"
									checked={settings.cameraMode === 'fly'}
									onCheckedChange={(checked) =>
										send({ cameraMode: (checked ? 'fly' : 'orbit') as CameraMode })
									}
								/>
							</div>
						</section>

						<section className="space-y-2">
							<Label>Grass density</Label>
							<div className="flex gap-1.5">
								{(['low', 'medium', 'high'] as const).map((density) => (
									<Button
										key={density}
										size="xs"
										variant={settings.grass === density ? 'default' : 'outline'}
										onClick={() => send({ grass: density as GrassDensity })}
									>
										{density[0].toUpperCase() + density.slice(1)}
									</Button>
								))}
							</div>
						</section>

						<Separator />

						<section className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
							<span className="text-muted-foreground">FPS</span>
							<span className="text-right tabular-nums">
								{stats
									? !Number.isFinite(stats.fps)
										? '0.00'
										: stats.fps < 1
											? stats.fps.toFixed(2)
											: stats.fps < 10
												? stats.fps.toFixed(1)
												: stats.fps.toFixed(0)
									: '—'}
							</span>
							<span className="text-muted-foreground">Frame time</span>
							<span className="text-right tabular-nums">
								{stats ? `${stats.frameMs.toFixed(1)} ms` : '—'}
							</span>
							<span className="text-muted-foreground">Backend</span>
							<span className="text-right">{backend}</span>
							<span className="text-muted-foreground">Triangles</span>
							<span className="text-right tabular-nums">
								{stats ? Math.round(stats.triangles).toLocaleString() : '—'}
							</span>
							<span className="text-muted-foreground">Objects</span>
							<span className="text-right tabular-nums">
								{stats ? Math.round(stats.objects).toLocaleString() : '—'}
							</span>
							<span className="text-muted-foreground">Draw calls</span>
							<span className="text-right tabular-nums">
								{stats ? Math.round(stats.drawCalls).toLocaleString() : '—'}
							</span>
						</section>
					</CardContent>
				</Card>
			) : null}
		</div>
	);
}

export function mountHud(engine: Engine): void {
	const host = document.querySelector('#hud');
	if (!host) throw new Error('The page has no HUD root.');
	createRoot(host).render(<Hud engine={engine} />);
}
