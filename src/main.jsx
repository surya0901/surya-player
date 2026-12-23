import React from 'react';
import ReactDOM from 'react-dom/client';
import { Desk, isWeb, isWindow } from './web.jsx';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {isWeb && !isWindow ? <Desk /> : <App />}
  </React.StrictMode>
);
