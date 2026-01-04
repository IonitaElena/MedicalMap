import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.js'
import { setAssetPath as setCalciteComponentsAssetPath } from '@esri/calcite-components/dist/components';
import { BrowserRouter } from 'react-router-dom';
import ReactDOM from 'react-dom';

setCalciteComponentsAssetPath("https://js.arcgis.com/calcite-components/2.13.2/assets");

// @ts-ignore
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);