import {
    useState,
    useContext,
    useEffect,
    type FormEvent,
} from 'react';

import Swal from 'sweetalert2';

import { BrandCollectionsContext } from '../../context/BrandCollectionsContext';
import { BrandsContext } from '../../context/BrandsContext';

import type { BrandCollectionDto } from '../../types/brandCollection';

interface BrandCollectionFormProps {
    collection?: BrandCollectionDto | null;
    onClose: () => void;
}

export function BrandCollectionForm({
    collection,
    onClose,
}: BrandCollectionFormProps) {

    // Отримуємо функції керування колекціями
    const collectionContext = useContext(BrandCollectionsContext);

    if (!collectionContext) {
        throw new Error(
            'BrandCollectionForm повинен використовуватися всередині BrandCollectionsProvider'
        );
    }

    const {
        addCollection,
        updateCollection,
        addBrandToCollection,
        removeBrandFromCollection,
    } = collectionContext;

    // Отримуємо список усіх брендів
    const brandsContext = useContext(BrandsContext);

    if (!brandsContext) {
        throw new Error(
            'BrandCollectionForm повинен використовуватися всередині BrandsProvider'
        );
    }

    const { brands } = brandsContext;

    // Стан полів форми
    const [collectionName, setCollectionName] = useState('');
    const [showInNavigation, setShowInNavigation] = useState(false);
    const [showOnBrandsPage, setShowOnBrandsPage] = useState(false);
    const [selectedBrandIds, setSelectedBrandIds] = useState<number[]>([]);
    const [isSaving, setIsSaving] = useState(false);

    // Заповнюємо форму під час редагування
    useEffect(() => {
        setCollectionName(collection?.collectionName ?? '');

        setShowInNavigation(
            collection?.showInNavigation ?? false
        );

        setShowOnBrandsPage(
            collection?.showOnBrandsPage ?? false
        );

        setSelectedBrandIds(
            collection?.brands.map(brand => brand.brandId) ?? []
        );
    }, [collection]);

    // Вибір або скасування вибору бренду
    const handleBrandChange = (brandId: number) => {
        setSelectedBrandIds(previous =>
            previous.includes(brandId)
                ? previous.filter(id => id !== brandId)
                : [...previous, brandId]
        );
    };

    // Збереження колекції
    const submit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const trimmedName = collectionName.trim();

        if (trimmedName.length < 2 || trimmedName.length > 100) {
            await Swal.fire({
                icon: 'warning',
                title: 'Некоректна назва колекції',
                text: 'Назва повинна містити від 2 до 100 символів.',
            });

            return;
        }

        try {
            setIsSaving(true);

            if (collection) {
                // Оновлюємо існуючу колекцію
                await updateCollection({
                    ...collection,
                    collectionName: trimmedName,
                    showInNavigation,
                    showOnBrandsPage,
                });

                const existingIds = collection.brands.map(
                    brand => brand.brandId
                );

                // Визначаємо, які бренди потрібно додати
                const brandsToAdd = selectedBrandIds.filter(
                    id => !existingIds.includes(id)
                );

                // Визначаємо, які бренди потрібно видалити
                const brandsToRemove = existingIds.filter(
                    id => !selectedBrandIds.includes(id)
                );

                // Додаємо нові бренди
                for (const brandId of brandsToAdd) {
                    await addBrandToCollection(
                        collection.brandCollectionId,
                        brandId
                    );
                }

                // Видаляємо бренди з колекції
                for (const brandId of brandsToRemove) {
                    await removeBrandFromCollection(
                        collection.brandCollectionId,
                        brandId
                    );
                }
            } else {
                // Створюємо нову колекцію
                const createdCollection = await addCollection({
                    collectionName: trimmedName,
                    showInNavigation,
                    showOnBrandsPage,
                    brands: [],
                });

                // Додаємо вибрані бренди до нової колекції
                for (const brandId of selectedBrandIds) {
                    await addBrandToCollection(
                        createdCollection.brandCollectionId,
                        brandId
                    );
                }
            }

            await Swal.fire({
                icon: 'success',
                title: collection
                    ? 'Колекцію оновлено'
                    : 'Колекцію додано',
                timer: 1500,
                showConfirmButton: false,
            });

            onClose();

        } catch (error) {
            console.error('Помилка збереження колекції:', error);

            await Swal.fire({
                icon: 'error',
                title: 'Помилка',
                text: 'Не вдалося зберегти колекцію.',
            });

        } finally {
            setIsSaving(false);
        }
    };

    return (
        <section className="brand-form-card">

            {/* Заголовок форми */}
            <div className="brand-form-card__header">
                <p className="brand-form-card__eyebrow">
                    {collection ? 'Редагування' : 'Новий запис'}
                </p>

                <h2>
                    {collection
                        ? 'Редагувати колекцію'
                        : 'Додати колекцію'}
                </h2>

                <p className="brand-form-card__description">
                    Налаштуйте колекцію та виберіть бренди.
                </p>
            </div>

            <form className="brand-form" onSubmit={submit}>

                {/* Назва колекції */}
                <div className="brand-form__field">
                    <label htmlFor="collectionName">
                        Назва колекції
                    </label>

                    <input
                        id="collectionName"
                        className="brand-form__input"
                        type="text"
                        placeholder="Введіть назву колекції"
                        value={collectionName}
                        onChange={e => setCollectionName(e.target.value)}
                        minLength={2}
                        maxLength={100}
                        required
                    />
                </div>

                {/* Налаштування відображення */}
                <div className="brand-collection-form__settings">

                    <p className="brand-collection-form__title">
                        Налаштування відображення
                    </p>

                    <label className="brand-collection-form__checkbox">
                        <input
                            type="checkbox"
                            checked={showInNavigation}
                            onChange={e =>
                                setShowInNavigation(e.target.checked)
                            }
                        />

                        <span>
                            Показувати в навігації
                        </span>
                    </label>

                    <label className="brand-collection-form__checkbox">
                        <input
                            type="checkbox"
                            checked={showOnBrandsPage}
                            onChange={e =>
                                setShowOnBrandsPage(e.target.checked)
                            }
                        />

                        <span>
                            Показувати на сторінці брендів
                        </span>
                    </label>

                </div>

                {/* Вибір брендів */}
                <div className="brand-collection-form__brands">

                    <div className="brand-collection-form__brands-header">
                        <p className="brand-collection-form__title">
                            Бренди колекції
                        </p>

                        <span>
                            Вибрано: {selectedBrandIds.length}
                        </span>
                    </div>

                    <div className="brand-collection-form__brands-list">

                        {brands.map(brand => (
                            <label
                                key={brand.brandId}
                                className="brand-collection-form__brand"
                            >
                                <input
                                    type="checkbox"
                                    checked={selectedBrandIds.includes(
                                        brand.brandId
                                    )}
                                    onChange={() =>
                                        handleBrandChange(brand.brandId)
                                    }
                                />

                                <span>
                                    {brand.brandName}
                                </span>
                            </label>
                        ))}

                        {brands.length === 0 && (
                            <p className="brand-collection-form__empty">
                                Брендів поки немає.
                            </p>
                        )}

                    </div>
                </div>

                {/* Кнопки форми */}
                <div className="brand-form__actions">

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