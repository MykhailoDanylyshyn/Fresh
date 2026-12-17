import { Link, useLocation } from 'react-router-dom';
import logo from '../../assets/logo-uk.png';
import './AdminHeader.css';

const NAV_ITEMS = [
    { label: 'Головна', to: '/' },
    { label: 'Товари', to: '/products' },
    { label: 'Бренди', to: '/brands' },
    { label: 'Категорії', to: '/categories' },
];

export default function AdminHeader() {
    const location = useLocation();

    return (
        <header className="admin-header">
            {/* Верхня чорна смуга */}
            <div className="admin-header__topbar">
                <span>FRESH</span>
                <span className="admin-header__separator">•</span>
                <span>ADMINISTRATION PANEL</span>
            </div>

            {/* Логотип */}
            <div className="admin-header__mainbar">
                <Link
                    to="/"
                    className="admin-header__logo"
                    aria-label="Fresh Admin"
                >
                    <img src={logo} alt="Fresh" />
                </Link>

                <div className="admin-header__label">
                    <span>ADMIN PANEL</span>
                    <strong>Панель адміністратора</strong>
                </div>
            </div>

            {/* Головна навігація */}
            <nav className="admin-header__nav">
                <ul>
                    {NAV_ITEMS.map(item => (
                        <li key={item.to}>
                            <Link
                                to={item.to}
                                className={
                                    location.pathname === item.to
                                        ? 'admin-header__link active'
                                        : 'admin-header__link'
                                }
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