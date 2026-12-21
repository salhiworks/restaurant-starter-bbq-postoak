/// <reference types="@profitstudio/restaurant-engine/vite-env" />
/// <reference types="vite/client" />
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Three self-hosted OFL families. Holtwood One SC (wide wood-type capitals, after nineteenth-century
// poster type) names the meats, the weights and the headlines; Courier Prime (a clean typewriter)
// carries every price, weight, time and the order ticket; Overpass (drawn from the US highway
// alphabet) sets everything people read at length.
import '@fontsource/holtwood-one-sc/latin-400.css';
import '@fontsource/courier-prime/latin-400.css';
import '@fontsource/courier-prime/latin-700.css';
import '@fontsource-variable/overpass/wght.css';
import { App } from './App';
import './styles.css';

createRoot(document.getElementById('root') as HTMLElement).render(<StrictMode><App /></StrictMode>);
