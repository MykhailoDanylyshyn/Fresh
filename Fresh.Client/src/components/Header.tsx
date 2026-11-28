import { useState, FormEvent } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import "./Header.css";

type NavItem = { label: string; to: string; variant?: "accent" | "sale" };

// Пункти меню. Поки це статичний масив; пізніше можна підтягувати категорії з GET /api/categories
const NAV_ITEMS: NavItem[] = [
    { label: "Різдво", to: "/catalog?category=christmas", variant: "accent" },
    { label: "Дівчата", to: "/catalog?category=girls" },
    { label: "Хлопчики", to: "/catalog?category=boys" },
    { label: "Немовлята", to: "/catalog?category=babies" },
    { label: "Жінки", to: "/catalog?category=women" },
    { label: "Чоловіки", to: "/catalog?category=men" },
    { label: "Дім", to: "/catalog?category=home" },
    { label: "Бренди", to: "/brands" },
    { label: "Оформлення", to: "/checkout", variant: "sale" },
];

type HeaderProps = {
    cartCount?: number; // кількість товарів у кошику (пізніше береться з контексту/стора кошика)
};

export default function Header({ cartCount = 0 }: HeaderProps) {
    const [query, setQuery] = useState("");
    const navigate = useNavigate();

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        const q = query.trim();
        if (q) navigate(`/catalog?search=${encodeURIComponent(q)}`);
    };
