import { WishlistPage } from '../components/Wishlist';
import { useParams } from "react-router-dom";
import { ProductPage } from "../pages/ProductPage";
import CartPage from "../pages/CartPage";
import HomePage from "../pages/HomePage";
import CheckoutPage from "../pages/CheckoutPage";
import { Routes, Route } from "react-router-dom";

import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { AccountPage } from "../pages/AcountPages";
import BrandsPage from "../pages/BrandsPage";
import AllBrandsPage from '../pages/AllBrandsPage';

function ProductRoute() { return <ProductPage productId={Number(useParams().id)} />; }
export default function AppRoutes() {
    return (
        <Routes>
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/catalog" element={<HomePage />} />
            <Route path="/products/:id" element={<ProductRoute />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/" element={<HomePage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/account" element={<AccountPage />} />
             {/* Сторінки брендів */}
            <Route path="/brands/all" element={<AllBrandsPage />} />
            <Route path="/brands" element={<BrandsPage />} />

        </Routes>
    );
}