import type { CategoryDto } from '../../types/category';

interface CategoryListProps {
    categories: CategoryDto[];
    onEdit: (category: CategoryDto) => void;
    onDelete: (category: CategoryDto) => void;
}

// Список усіх категорій
export function CategoryList({
    categories,
    onEdit,
    onDelete,
}: CategoryListProps) {
    return (
        <section className="category-list">
            <div className="category-list__header">
                <h2>Усі категорії</h2>

                <span className="category-list__count">
                    Усього: {categories.length}
                </span>
            </div>

            <div className="category-table-wrapper">
                <table className="category-table">
                    <thead>
                        <tr>
                            <th>Назва категорії</th>
                            <th>Дії</th>
                        </tr>
                    </thead>

                    <tbody>
                        {categories.map(category => (
                            <tr key={category.categoryId}>
                     
                                <td className="category-table__name">
                                    {category.categoryName}
                                </td>

                                <td>
                                    <div className="category-table__actions">
                                        <button
                                            type="button"
                                            className="button button--edit"
                                            onClick={() => onEdit(category)}
                                        >
                                            Редагувати
                                        </button>

                                        <button
                                            type="button"
                                            className="button button--delete"
                                            onClick={() => onDelete(category)}
                                        >
                                            Видалити
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}

                        {categories.length === 0 && (
                            <tr>
                                <td colSpan={3} className="category-table__empty">
                                    Категорій поки немає.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}