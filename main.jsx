import React from 'react';
import ReactDOM from 'react-dom/client';
import TaskTracker from './app.jsx';
import './index.css';

// Remove loading screen after React mounts
setTimeout(() => {
    const loadingScreen = document.querySelector('.loading-screen');
    if (loadingScreen) {
        loadingScreen.style.opacity = '0';
        loadingScreen.style.transition = 'opacity 0.5s ease-out';
        setTimeout(() => loadingScreen.remove(), 500);
    }
}, 100);

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <TaskTracker />
    </React.StrictMode>
);
