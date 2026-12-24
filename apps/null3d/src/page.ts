// The page module, on the main thread: it owns the DOM, starts the engine, and mounts the HUD.
import './index.css';
import { createEngine, startWithFallback } from '@null3d/engine';
import { showFailure } from './failure';
import { mountHud } from './hud';

const canvas = document.querySelector('canvas');
if (!canvas) throw new Error('The page has no canvas element.');

try {
	const engine = await startWithFallback(canvas, (nextCanvas) =>
		createEngine({
			canvas: nextCanvas,
			sketch: new URL('./sketch.ts', import.meta.url),
			preset: 'medium',
		}),
	);
	engine.onSketchError((error) => {
		console.error(error);
	});
	mountHud(engine);
	await engine.firstFrame;
	document.querySelector('#loading')?.remove();
} catch (error) {
	showFailure();
	throw error;
}
