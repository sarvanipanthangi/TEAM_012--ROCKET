import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles/base.css';
import './styles/home.css';
import './styles/pages.css';
import './styles/photos.css';

window.history.scrollRestoration = 'manual';
createRoot(document.getElementById('root')).render(<App />);
