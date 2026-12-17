import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.jsx';
import './index.css';
createRoot(document.getElementById('root')).render(<App createEngine={()=>new Worker(new URL("./live-engine.js",import.meta.url),{type:"module"})}/>);
