import { WishlistLink } from '../Wishlist';
import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import "./Header.css";
import visaLogo from "../../assets/visa.svg";
import mastercardLogo from "../../assets/mastercard.svg";
import applePayLogo from "../../assets/applepay.svg";
import googlePayLogo from "../../assets/googlepay.svg";
import logoUk from "../../assets/logo-uk.png";
import logoEn from "../../assets/logo-en.png";
import logoRu from "../../assets/logo-ru.png";
import { useLanguage } from "../../i18n/LanguageContext";
import { LANGS, LANG_LABELS } from "../../i18n/translations";
import type { Lang, TranslationKey } from "../../i18n/translations";
import BrandsMegaMenu from "../brands/BrandsMegaMenu";
import { useEffect } from "react";
import { useCart } from "../../api/cart";
import { getAuthToken } from "../../api/httpClient";
import { getGuestCart, type GuestCartItem } from "../../api/guestCart";
import { API_ORIGIN } from "../../api/axiosInstance";

type NavItem = { label: TranslationKey; to: string; variant?: "accent" | "sale" };

const LANGUAGE_LOGOS: Record<Lang, string> = {
    uk: logoUk,
    en: logoEn,
    ru: logoRu,
};

const LANGUAGE_FLAGS: Record<Lang, string> = {
    uk: "uk",
    en: "en",
    ru: "ru",
};

const NAV_ITEMS: NavItem[] = [
    { label: "nav.christmas", to: "/catalog?category=christmas", variant: "accent" },
    { label: "nav.girls", to: "/catalog?category=girls" },
    { label: "nav.boys", to: "/catalog?category=boys" },
    { label: "nav.babies", to: "/catalog?category=babies" },
    { label: "nav.women", to: "/catalog?category=women" },
    { label: "nav.men", to: "/catalog?category=men" },
    { label: "nav.home", to: "/catalog?category=home" },
    { label: "nav.brands", to: "/brands" },
    { label: "nav.checkout", to: "/checkout", variant: "sale" },
];

type HeaderProps = {
    cartCount?: number; // кількість товарів у кошику (пізніше береться з контексту/стора кошика)
};

export default function Header({ cartCount = 0 }: HeaderProps) {
    const [query, setQuery] = useState("");
    const [activeMenu, setActiveMenu] = useState<"brands" | null>(null);
    const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);
    const navigate = useNavigate();
    const { t, lang, setLang } = useLanguage();
    const logo = LANGUAGE_LOGOS[lang];
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [guestItems, setGuestItems] = useState<GuestCartItem[]>(getGuestCart);

    const isAuthenticated = Boolean(getAuthToken());
    const cart = useCart();

    useEffect(() => {
        const updateGuestCart = () => setGuestItems(getGuestCart());

        window.addEventListener("fresh-guest-cart-changed", updateGuestCart);

        return () => {
            window.removeEventListener("fresh-guest-cart-changed", updateGuestCart);
        };
    }, []);

    const items = isAuthenticated
        ? cart.data?.items ?? []
        : guestItems;

    const totalItems = isAuthenticated
        ? cart.data?.totalItems ?? cartCount
        : guestItems.reduce((sum, item) => sum + item.quantity, 0);

    const totalAmount = isAuthenticated
        ? cart.data?.totalAmount ?? 0
        : guestItems.reduce(
            (sum, item) => sum + item.unitPrice * item.quantity,
            0
        );

    const getImage = (url?: string | null) => {
        if (!url) return null;

        try {
            return new URL(url, API_ORIGIN).href;
        } catch {
            return null;
        }
    };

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
                    <span>{t("header.weAccept")}</span>
                    <span className="pay pay--visa" aria-label="Visa">
                        <img src={visaLogo} alt="Visa" />
                    </span>
                    <span className="pay pay--mc" aria-label="Mastercard">
                        <img src={mastercardLogo} alt="Mastercard" />
                    </span>
                    <span className="pay pay--apple" aria-label="Apple Pay">
                        <img src={applePayLogo} alt="Apple Pay" />
                    </span>
                    <span className="pay pay--google" aria-label="Google Pay">
                        <img src={googlePayLogo} alt="Google Pay" />
                    </span>
                </div>
                <div className="language-switcher">
                    <button
                        type="button"
                        className="topbar__flag"
                        title={t("header.language")}
                        aria-label={t("header.language")}
                        aria-haspopup="menu"
                        aria-expanded={isLanguageMenuOpen}
                        onClick={() => setIsLanguageMenuOpen((isOpen) => !isOpen)}
                    >
                        <span className={`language-flag language-flag--${LANGUAGE_FLAGS[lang]} language-flag--current`} aria-hidden="true" />
                    </button>
                    {isLanguageMenuOpen && (
                        <div className="language-menu" role="menu" aria-label={t("header.language")}>
                            {LANGS.map((code) => (
                                <button
                                    key={code}
                                    type="button"
                                    role="menuitemradio"
                                    aria-checked={lang === code}
                                    className={`language-menu__option${lang === code ? " language-menu__option--active" : ""}`}
                                    onClick={() => {
                                        setLang(code);
                                        setIsLanguageMenuOpen(false);
                                    }}
                                >
                                    <span className={`language-flag language-flag--${LANGUAGE_FLAGS[code]}`} aria-hidden="true" />
                                    <span>{LANG_LABELS[code]}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Пошук / логотип / іконки */}
            <div className="mainbar">
                <form className="search" onSubmit={handleSearch} role="search">
                    <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={t("header.searchPlaceholder")}
                        aria-label={t("header.searchLabel")}
                    />
                    <button type="submit" aria-label={t("header.searchButton")}>
                        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                            <circle cx="10.5" cy="10.5" r="6.5" />
                            <path d="M15.5 15.5 21 21" />
                        </svg>
                    </button>
                </form>

                <Link to="/" className="logo" aria-label={t("header.homeLabel")}>
                    <img src={logo} alt="Fresh" />
                </Link>

                <div className="actions">
                    <WishlistLink />
                    <Link to="/account" aria-label={t("header.account")}>
                        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="8" r="4" />
                            <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" />
                        </svg>
                    </Link>
                    <div
                        className="header-cart"
                        onMouseEnter={() => setIsCartOpen(true)}
                        onMouseLeave={() => setIsCartOpen(false)}
                    >
                        <button
                            type="button"
                            className="header-cart__trigger"
                            aria-expanded={isCartOpen}
                            aria-label={t("header.cartItems", { count: totalItems })}
                            onClick={() => setIsCartOpen(prev => !prev)}
                        >
                            <svg viewBox="0 0 24 24" width="26" height="26"
                                fill="none" stroke="currentColor" strokeWidth="1.6"
                                strokeLinecap="round" strokeLinejoin="round">
                                <path d="M5 8h14l-1 12H6z" />
                                <path d="M9 8V6a3 3 0 0 1 6 0v2" />
                            </svg>

                            <span className="cart__count">{totalItems}</span>
                        </button>

                        {isCartOpen && (
                            <div className="mini-cart">
                                <div className="mini-cart__header">
                                    {totalItems} ПОЗИЦІЙ У КОШИКУ
                                </div>

                                {isAuthenticated && cart.isLoading ? (
                                    <p className="mini-cart__empty">Завантаження...</p>
                                ) : items.length === 0 ? (
                                    <p className="mini-cart__empty">Кошик порожній</p>
                                ) : (
                                    <div className="mini-cart__products">
                                        {items.map(item => {
                                            const imageUrl = getImage(item.productImageURL);

                                            return (
                                                <div
                                                    className="mini-cart__product"
                                                    key={
                                                        "cartItemId" in item
                                                            ? item.cartItemId
                                                            : item.productSizeId
                                                    }
                                                >
                                                    {imageUrl ? (
                                                        <img src={imageUrl} alt={item.productName} />
                                                    ) : (
                                                        <div className="mini-cart__placeholder">
                                                            Фото
                                                        </div>
                                                    )}

                                                    <div className="mini-cart__info">
                                                        <strong>{item.productName}</strong>
                                                        <span>Розмір: {item.sizeName}</span>
                                                        <span>Кількість: {item.quantity}</span>
                                                    </div>

                                                    <strong className="mini-cart__price">
                                                        {(item.unitPrice * item.quantity).toFixed(2)}
                                                    </strong>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}

                                <div className="mini-cart__total">
                                    <span>Разом</span>
                                    <strong>{totalAmount.toFixed(2)}</strong>
                                </div>

                                <div className="mini-cart__delivery">
                                    Доставка буде розрахована під час оформлення замовлення.
                                </div>

                                <div className="mini-cart__actions">
                                    <Link
                                        to="/cart"
                                        className="mini-cart__button mini-cart__button--outline"
                                        onClick={() => setIsCartOpen(false)}
                                    >
                                        ПЕРЕГЛЯНУТИ КОШИК
                                    </Link>

                                    <Link
                                        to={isAuthenticated ? "/checkout" : "/login"}
                                        className="mini-cart__button mini-cart__button--black"
                                        onClick={() => setIsCartOpen(false)}
                                    >
                                        ДО ОФОРМЛЕННЯ
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Головне меню */}
            <nav onClick={() => setActiveMenu(null)}
                className="mainnav"
                aria-label={t("header.mainMenu")}
                onMouseLeave={() => setActiveMenu(null)}
                onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                        setActiveMenu(null);
                    }
                }}
            >
                <ul>
                    {NAV_ITEMS.map((item) => {
                        const isBrandsItem = item.to === "/brands";

                        return (
                            <li
                                key={item.to}
                                onMouseEnter={() =>
                                    setActiveMenu(isBrandsItem ? "brands" : null)
                                }
                                onFocus={() => {
                                    if (isBrandsItem) {
                                        setActiveMenu("brands");
                                    }
                                }}
                            >
                                <Link
                                    to={item.to}
                                    className={`mainnav__link${item.variant ? ` mainnav__link--${item.variant}` : ""}${current === item.to ? " active" : ""}`}
                                    aria-haspopup={isBrandsItem ? "true" : undefined}
                                    aria-expanded={
                                        isBrandsItem
                                            ? activeMenu === "brands"
                                            : undefined
                                    }
                                >
                                    {t(item.label)}
                                </Link>

                                {isBrandsItem && activeMenu === "brands" && (
                                    <BrandsMegaMenu />
                                )}
                            </li>
                        );
                    })}
                </ul>
            </nav>
        </header>
    );
}