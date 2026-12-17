import { useState } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

import { useCategories } from '../context/CategoriesContext';
import { CategoryForm } from '../components/categories/CategoryForm';
import { CategoryList } from '../components/categories/CategoryList';
import type { CategoryDto } from '../types/category';

import './CategoriesPage.css';

// Сторінка керування категоріями
export default function CategoriesPage() {
    const { categories, deleteCategory } = useCategories();

    // Стан відкриття форми та вибраної категорії
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] =
        useState<CategoryDto | null>(null);

    // Відкриття форми створення категорії
    const handleAdd = () => {
        setSelectedCategory(null);
        setIsFormOpen(true);
    };

    // Відкриття форми редагування категорії
    const handleEdit = (category: CategoryDto) => {
        setSelectedCategory(category);
        setIsFormOpen(true);
    };

    // Закриття форми
    const handleCloseForm = () => {
        setIsFormOpen(false);
        setSelectedCategory(null);
    };

    // Видалення категорії з підтвердженням
    const handleDelete = async (category: CategoryDto) => {
        const result = await Swal.fire({
            title: 'Видалити категорію?',
            text: `Ви дійсно хочете видалити категорію "${category.categoryName}"?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Так, видалити',
            cancelButtonText: 'Скасувати',
            confirmButtonColor: '#d33',
        });

        if (!result.isConfirmed) return;

        try {
            await deleteCategory(category.categoryId);

            await Swal.fire({
                icon: 'success',
                title: 'Категорію видалено',
                timer: 1500,
                showConfirmButton: false,
            });
        } catch (error) {
            console.error('Помилка видалення категорії:', error);

            // Перевіряємо помилку 409 Conflict
            if (axios.isAxiosError(error) && error.response?.status === 409) {
                const message = error.response.data?.message;

                await Swal.fire({
                    icon: 'warning',
                    title: 'Неможливо видалити категорію',
                    text: message || 'Категорія використовується товарами або розмірами.',
                });

                return;
            }

            await Swal.fire({
                icon: 'error',
                title: 'Помилка',
                text: 'Не вдалося видалити категорію.',
            });
        }
    };

    return (
        <main className="categories-page">
            <div className="categories-page__header">
                <div>
                    <p className="categories-page__eyebrow">
                        Каталог
                    </p>

                    <h1>Керування категоріями</h1>

                    <p className="categories-page__description">
                        Перегляд та керування категоріями магазину.
                    </p>
                </div>

                <button
                    className="button button--primary"
                    onClick={handleAdd}
                >
                    + Додати категорію
                </button>
            </div>

            <div className={`categories-layout ${isFormOpen ? 'categories-layout--with-form' : ''}`}>
                <div className="categories-layout__list">
                    <CategoryList
                        categories={categories}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                    />
                </div>

                {isFormOpen && (
                    <aside className="categories-layout__form">
                        <CategoryForm
                            category={selectedCategory}
                            onClose={handleCloseForm}
                        />
                    </aside>
                )}
            </div>
        </main>
    );
}