import { useState } from "react";
import type { SyntheticEvent } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import "./Header.css";
import logo from "../../assets/logo.png";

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

    const location = useLocation();
    const current = location.pathname + location.search;

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        const q = query.trim();
        if (q) navigate(`/catalog?search=${encodeURIComponent(q)}`);
    };

    return (
        <header className="site-header">
            {/* Верхня чорна смуга */}
            <div className="topbar">
                <div className="topbar__payments">
                    <span>Ми приймаємо</span>
                    <span className="pay pay--visa">VISA</span>
                    <span className="pay pay--mc">
                        <i /><i />
                    </span>
                    <span className="pay"> Pay</span>
                    <span className="pay">G Pay</span>
                </div>
                <span className="topbar__flag" title="Українська" aria-label="Українська" />
            </div>

            {/* Пошук / логотип / іконки */}
            <div className="mainbar">
                <form className="search" onSubmit={handleSearch} role="search">
                    <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="пошук чого завгодно тут..."
                        aria-label="Пошук товарів"
                    />
                    <button type="submit" aria-label="Шукати">
                        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                            <circle cx="10.5" cy="10.5" r="6.5" />
                            <path d="M15.5 15.5 21 21" />
                        </svg>
                    </button>
                </form>

                <Link to="/" className="logo" aria-label="Fresh — на головну">
                    <img src={logo} alt="Fresh" />
                </Link>

                <div className="actions">
                    <Link to="/account" aria-label="Особистий кабінет">
                        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="8" r="4" />
                            <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" />
                        </svg>
                    </Link>
                    <Link to="/cart" className="cart" aria-label={`Кошик, товарів: ${cartCount}`}>
                        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M5 8h14l-1 12H6z" />
                            <path d="M9 8V6a3 3 0 0 1 6 0v2" />
                        </svg>
                        <span className="cart__count">{cartCount}</span>
                    </Link>
                </div>
            </div>

            {/* Головне меню */}
            <nav className="mainnav" aria-label="Головне меню">
                <ul>
                    {NAV_ITEMS.map((item) => (
                        <li key={item.to}>
                            <Link
                                to={item.to}
                                className={`mainnav__link${item.variant ? ` mainnav__link--${item.variant}` : ""}${current === item.to ? " active" : ""}`}
                            >
                                {item.label}
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
        </header>
    );
}