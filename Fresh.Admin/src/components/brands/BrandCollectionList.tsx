import type { BrandCollectionDto } from '../../types/brandCollection';

interface BrandCollectionListProps {
    collections: BrandCollectionDto[];
    onEdit: (collection: BrandCollectionDto) => void;
    onDelete: (collection: BrandCollectionDto) => void;
}

// Список усіх колекцій брендів
export function BrandCollectionList({
    collections,
    onEdit,
    onDelete,
}: BrandCollectionListProps) {
    return (
        <section className="brand-list">
            <div className="brand-list__header">
                <h2>Колекції брендів</h2>

                <span className="brand-list__count">
                    Усього: {collections.length}
                </span>
            </div>

            <div className="brand-table-wrapper">
                <table className="brand-table">
                    <thead>
                        <tr>
                          
                            <th>Назва колекції</th>
                            <th>Бренди</th>
                            <th>Навігація</th>
                            <th>Сторінка брендів</th>
                            <th>Дії</th>
                        </tr>
                    </thead>

                    <tbody>
                        {collections.map(collection => (
                            <tr key={collection.brandCollectionId}>
                    

                                <td className="brand-table__name">
                                    {collection.collectionName}
                                </td>

                                <td>
                                    <span className="status status--yes">
                                        {collection.brands.length}
                                    </span>
                                </td>

                                <td>
                                    <span className={
                                        collection.showInNavigation
                                            ? 'status status--yes'
                                            : 'status status--no'
                                    }>
                                        {collection.showInNavigation ? 'Так' : 'Ні'}
                                    </span>
                                </td>

                                <td>
                                    <span className={
                                        collection.showOnBrandsPage
                                            ? 'status status--yes'
                                            : 'status status--no'
                                    }>
                                        {collection.showOnBrandsPage ? 'Так' : 'Ні'}
                                    </span>
                                </td>

                                <td>
                                    <div className="brand-table__actions">
                                        <button
                                            type="button"
                                            className="button button--edit"
                                            onClick={() => onEdit(collection)}
                                        >
                                            Редагувати
                                        </button>

                                        <button
                                            type="button"
                                            className="button button--delete"
                                            onClick={() => onDelete(collection)}
                                        >
                                            Видалити
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}

                        {collections.length === 0 && (
                            <tr>
                                <td colSpan={6} className="brand-table__empty">
                                    Колекцій поки немає.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}