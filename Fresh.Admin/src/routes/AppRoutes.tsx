import { BrowserRouter, Routes, Route } from 'react-router-dom';

import HomePage from '../pages/HomePage';
import BrandsPage from '../pages/BrandsPage';
import CategoriesPage from '../pages/CategoriesPage';

import AdminHeader from '../components/layout/AdminHeader';

export default function AppRoutes() {
    return (
        <BrowserRouter>
            <AdminHeader />

            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/brands" element={<BrandsPage />} />
                <Route path="/categories" element={<CategoriesPage />} />
            </Routes>
        </BrowserRouter>
    );
}