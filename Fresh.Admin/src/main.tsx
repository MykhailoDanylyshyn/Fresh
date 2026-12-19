import React from 'react';
import ReactDOM from 'react-dom/client';

import App from './App';
import './index.css';

import { BrandsProvider } from './context/BrandsContext';
import { CategoriesProvider } from './context/CategoriesContext';
import { BrandCollectionsProvider } from './context/BrandCollectionsContext';

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <BrandsProvider>
            <CategoriesProvider>
                <BrandCollectionsProvider>
                    <App />
                </BrandCollectionsProvider>
            </CategoriesProvider>
        </BrandsProvider>
    </React.StrictMode>
);