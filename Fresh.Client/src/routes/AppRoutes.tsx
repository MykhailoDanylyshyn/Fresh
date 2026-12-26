import { Routes, Route, useParams } from "react-router-dom";
import HomePage from "../pages/HomePage";
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { AccountPage } from "../pages/AcountPages";
import { ProductPage } from '../pages/ProductPage';

function ProductRoutePage() {
  const { id } = useParams();
  const productId = Number(id) || 1;

  return <ProductPage productId={productId} apiBaseUrl="http://localhost:5082" />;
}

export default function AppRoutes() {
    return (
        <Routes>
            <Route path="/product/:id" element={<ProductRoutePage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/account" element={<AccountPage />} />
        </Routes>
    );
}