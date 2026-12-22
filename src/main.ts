import { loadTasks } from './services/storage.js';
import { loadPreferences } from './services/preferences.js'
import { initializeTasks } from './features/tasks.js';
import { initializeEvents } from './ui/events.js';
import { renderApp } from './ui/render.js';

initializeTasks(loadTasks());;
loadPreferences();
initializeEvents();
renderApp();