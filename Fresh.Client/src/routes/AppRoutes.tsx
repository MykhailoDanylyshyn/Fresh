import { Routes, Route } from "react-router-dom";

import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { AccountPage } from "../pages/AcountPages";
import BrandsPage from "../pages/BrandsPage";
import AllBrandsPage from '../pages/AllBrandsPage';

export default function AppRoutes() {
    return (
        <Routes>
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/account" element={<AccountPage />} />
             {/* Сторінки брендів */}
            <Route path="/brands/all" element={<AllBrandsPage />} />
            <Route path="/brands" element={<BrandsPage />} />
        </Routes>
    );
}