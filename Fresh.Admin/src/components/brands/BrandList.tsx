import { useEffect, useState } from 'react';
import type { BrandDto } from '../../types/brand';
import { API_BASE_URL } from '../../api/axiosInstance';

interface BrandListProps {
    brands: BrandDto[];
    onEdit: (brand: BrandDto) => void;
    onDelete: (brand: BrandDto) => void;
}

const PAGE_SIZE = 20;

// Формуємо посилання на зображення бренду
function getImageUrl(imageUrl: string | null) {
    if (!imageUrl) return null;

    if (imageUrl.startsWith('http')) {
        return imageUrl;
    }

    const serverUrl = API_BASE_URL.replace(/\/api\/?$/, '');

    return `${serverUrl}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
}

// Список усіх брендів
export function BrandList({
    brands,
    onEdit,
    onDelete,
}: BrandListProps) {
    const [currentPage, setCurrentPage] = useState(1);

    const totalPages = Math.ceil(brands.length / PAGE_SIZE);

    // Повертаємося на останню доступну сторінку після видалення
    useEffect(() => {
        if (currentPage > Math.max(totalPages, 1)) {
            setCurrentPage(Math.max(totalPages, 1));
        }
    }, [currentPage, totalPages]);

    const startIndex = (currentPage - 1) * PAGE_SIZE;
    const currentBrands = brands.slice(startIndex, startIndex + PAGE_SIZE);

    const startItem = brands.length === 0 ? 0 : startIndex + 1;
    const endItem = Math.min(startIndex + PAGE_SIZE, brands.length);

    return (
        <section className="brand-list">
            <div className="brand-list__header">
                <div>
                    <h2>Бренди</h2>
                    <p className="brand-list__subtitle">
                        Усі бренди магазину
                    </p>
                </div>

                <span className="brand-list__count">
                    {brands.length} брендів
                </span>
            </div>

            {/* Пагінація */}
            <div className="brand-pagination">
                <span className="brand-pagination__info">
                    Показано {startItem}–{endItem} із {brands.length}
                </span>

                {totalPages > 1 && (
                    <div className="brand-pagination__buttons">
                        <button
                            type="button"
                            className="brand-pagination__arrow"
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(page => page - 1)}
                        >
                            ‹
                        </button>

                        {Array.from(
                            { length: totalPages },
                            (_, index) => index + 1
                        ).map(page => (
                            <button
                                key={page}
                                type="button"
                                className={`brand-pagination__number ${
                                    currentPage === page
                                        ? 'brand-pagination__number--active'
                                        : ''
                                }`}
                                onClick={() => setCurrentPage(page)}
                            >
                                {page}
                            </button>
                        ))}

                        <button
                            type="button"
                            className="brand-pagination__arrow"
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage(page => page + 1)}
                        >
                            ›
                        </button>
                    </div>
                )}
            </div>

            {/* Таблиця брендів */}
            <div className="brand-table-wrapper">
                <table className="brand-table">
                    <thead>
                        <tr>
                            <th className="brand-table__photo-heading">Фото</th>
                            <th>ID</th>
                            <th>Назва бренду</th>
                            <th className="brand-table__actions-heading">
                                Дії
                            </th>
                        </tr>
                    </thead>

                    <tbody>
                        {currentBrands.map(brand => (
                            <tr key={brand.brandId}>
                                <td>
                                    {brand.imageUrl ? (
                                        <img
                                            className="brand-table__image"
                                            src={getImageUrl(brand.imageUrl) ?? ''}
                                            alt={brand.brandName}
                                        />
                                    ) : (
                                        <div className="brand-table__no-image">
                                            Немає фото
                                        </div>
                                    )}
                                </td>

                                <td className="brand-table__id">
                                    {brand.brandId}
                                </td>

                                <td className="brand-table__name">
                                    {brand.brandName}
                                </td>

                                <td>
                                    <div className="brand-table__actions">
                                        <button
                                            type="button"
                                            className="button button--edit"
                                            onClick={() => onEdit(brand)}
                                        >
                                            Редагувати
                                        </button>

                                        <button
                                            type="button"
                                            className="button button--delete"
                                            onClick={() => onDelete(brand)}
                                        >
                                            Видалити
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}

                        {brands.length === 0 && (
                            <tr>
                                <td colSpan={4} className="brand-table__empty">
                                    Брендів поки немає.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}