import {
    useState,
    useContext,
    useEffect,
    type FormEvent,
} from 'react';

import Swal from 'sweetalert2';

import { CategoriesContext } from '../../context/CategoriesContext';
import type { CategoryDto } from '../../types/category';

interface CategoryFormProps {
    category?: CategoryDto | null;
    onClose: () => void;
}

export function CategoryForm({ category, onClose }: CategoryFormProps) {

    // Отримуємо функції керування категоріями з Context
    const context = useContext(CategoriesContext);

    if (!context) {
        throw new Error(
            'CategoryForm повинен використовуватися всередині CategoriesProvider'
        );
    }

    const { addCategory, updateCategory } = context;

    // Стан поля назви категорії
    const [categoryName, setCategoryName] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    // Заповнюємо форму під час редагування
    useEffect(() => {
        setCategoryName(category?.categoryName ?? '');
    }, [category]);

    // Збереження категорії
    const submit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!categoryName.trim()) {
            await Swal.fire({
                icon: 'warning',
                title: 'Введіть назву категорії',
            });
            return;
        }

        try {
            setIsSaving(true);

            // Оновлюємо існуючу категорію
            if (category) {
                await updateCategory({
                    categoryId: category.categoryId,
                    categoryName: categoryName.trim(),
                });
            } else {
                // Створюємо нову категорію
                await addCategory({
                    categoryName: categoryName.trim(),
                });
            }

            await Swal.fire({
                icon: 'success',
                title: category ? 'Категорію оновлено' : 'Категорію додано',
                timer: 1500,
                showConfirmButton: false,
            });

            onClose();

        } catch (error) {
            console.error('Помилка збереження категорії:', error);

            await Swal.fire({
                icon: 'error',
                title: 'Помилка',
                text: 'Не вдалося зберегти категорію.',
            });

        } finally {
            setIsSaving(false);
        }
    };

    return (
        <section className="category-form-card">
            <div className="category-form-card__header">
                <p className="category-form-card__eyebrow">
                    {category ? 'Редагування' : 'Новий запис'}
                </p>

                <h2>
                    {category ? 'Редагувати категорію' : 'Додати категорію'}
                </h2>

                <p className="category-form-card__description">
                    Введіть назву категорії каталогу.
                </p>
            </div>

            <form className="category-form" onSubmit={submit}>
                <div className="category-form__field">
                    <label htmlFor="categoryName">
                        Назва категорії
                    </label>

                    <input
                        id="categoryName"
                        className="category-form__input"
                        type="text"
                        placeholder="Наприклад, Girls"
                        value={categoryName}
                        onChange={e => setCategoryName(e.target.value)}
                        required
                    />
                </div>

                <div className="category-form__actions">
                    <button
                        className="button button--primary"
                        type="submit"
                        disabled={isSaving}
                    >
                        {isSaving ? 'Збереження...' : 'Зберегти'}
                    </button>

                    <button
                        className="button button--secondary"
                        type="button"
                        onClick={onClose}
                        disabled={isSaving}
                    >
                        Скасувати
                    </button>
                </div>
            </form>
        </section>
    );
}