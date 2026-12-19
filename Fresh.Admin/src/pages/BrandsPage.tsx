import { useState } from 'react';
import Swal from 'sweetalert2';

import './BrandsPage.css';

import { useBrands } from '../context/BrandsContext';
import { useBrandCollections } from '../context/BrandCollectionsContext';

import { BrandForm } from '../components/brands/BrandForm';
import { BrandList } from '../components/brands/BrandList';
import { BrandCollectionForm } from '../components/brands/BrandCollectionForm';
import { BrandCollectionList } from '../components/brands/BrandCollectionList';

import type { BrandDto } from '../types/brand';
import type { BrandCollectionDto } from '../types/brandCollection';

// Сторінка керування брендами та колекціями
export default function BrandsPage() {
    const { brands, deleteBrand } = useBrands();

    const {
        collections,
        deleteCollection,
    } = useBrandCollections();

    // Активна вкладка
    const [activeTab, setActiveTab] = useState<'brands' | 'collections'>('brands');

    // Стан форми брендів
    const [isBrandFormOpen, setIsBrandFormOpen] = useState(false);
    const [selectedBrand, setSelectedBrand] = useState<BrandDto | null>(null);

    // Стан форми колекцій
    const [isCollectionFormOpen, setIsCollectionFormOpen] = useState(false);
    const [selectedCollection, setSelectedCollection] =
        useState<BrandCollectionDto | null>(null);

    // Відкриття форми створення бренду
    const handleAddBrand = () => {
        setSelectedBrand(null);
        setIsBrandFormOpen(true);
    };

    // Відкриття форми редагування бренду
    const handleEditBrand = (brand: BrandDto) => {
        setSelectedBrand(brand);
        setIsBrandFormOpen(true);
    };

    // Закриття форми бренду
    const handleCloseBrandForm = () => {
        setIsBrandFormOpen(false);
        setSelectedBrand(null);
    };

    // Видалення бренду
    const handleDeleteBrand = async (brand: BrandDto) => {
        const result = await Swal.fire({
            title: 'Видалити бренд?',
            text: `Ви дійсно хочете видалити бренд "${brand.brandName}"?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Так, видалити',
            cancelButtonText: 'Скасувати',
            confirmButtonColor: '#d33',
        });

        if (!result.isConfirmed) return;

        try {
            await deleteBrand(brand.brandId);

            await Swal.fire({
                icon: 'success',
                title: 'Бренд видалено',
                timer: 1500,
                showConfirmButton: false,
            });
        } catch {
            await Swal.fire({
                icon: 'error',
                title: 'Помилка',
                text: 'Не вдалося видалити бренд. Можливо, він використовується в колекціях.',
            });
        }
    };

    // Відкриття форми створення колекції
    const handleAddCollection = () => {
        setSelectedCollection(null);
        setIsCollectionFormOpen(true);
    };

    // Відкриття форми редагування колекції
    const handleEditCollection = (collection: BrandCollectionDto) => {
        setSelectedCollection(collection);
        setIsCollectionFormOpen(true);
    };

    // Закриття форми колекції
    const handleCloseCollectionForm = () => {
        setIsCollectionFormOpen(false);
        setSelectedCollection(null);
    };

    // Видалення колекції
    const handleDeleteCollection = async (collection: BrandCollectionDto) => {
        const result = await Swal.fire({
            title: 'Видалити колекцію?',
            text: `Ви дійсно хочете видалити колекцію "${collection.collectionName}"?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Так, видалити',
            cancelButtonText: 'Скасувати',
            confirmButtonColor: '#d33',
        });

        if (!result.isConfirmed) return;

        try {
            await deleteCollection(collection.brandCollectionId);

            await Swal.fire({
                icon: 'success',
                title: 'Колекцію видалено',
                timer: 1500,
                showConfirmButton: false,
            });
        } catch (error) {
            console.error('Помилка видалення колекції:', error);

            await Swal.fire({
                icon: 'error',
                title: 'Помилка',
                text: 'Не вдалося видалити колекцію.',
            });
        }
    };

    return (
        <main className="brands-page">
            {/* Заголовок сторінки */}
            <div className="brands-page__header">
                <div>
                    <p className="brands-page__eyebrow">
                        Каталог
                    </p>

                    <h1>Керування брендами</h1>

                    <p className="brands-page__description">
                        Керування брендами та їхніми колекціями.
                    </p>
                </div>

                <button
                    className="button button--primary"
                    onClick={
                        activeTab === 'brands'
                            ? handleAddBrand
                            : handleAddCollection
                    }
                >
                    {activeTab === 'brands'
                        ? '+ Додати бренд'
                        : '+ Додати колекцію'}
                </button>
            </div>

            {/* Вкладки */}
            <div className="brands-tabs">
                <button
                    type="button"
                    className={`brands-tabs__button ${
                        activeTab === 'brands'
                            ? 'brands-tabs__button--active'
                            : ''
                    }`}
                    onClick={() => {
                        setActiveTab('brands');
                        handleCloseCollectionForm();
                    }}
                >
                    Бренди
                    <span>{brands.length}</span>
                </button>

                <button
                    type="button"
                    className={`brands-tabs__button ${
                        activeTab === 'collections'
                            ? 'brands-tabs__button--active'
                            : ''
                    }`}
                    onClick={() => {
                        setActiveTab('collections');
                        handleCloseBrandForm();
                    }}
                >
                    Колекції
                    <span>{collections.length}</span>
                </button>
            </div>

            {/* Вміст вкладок */}
            {activeTab === 'brands' && (
                <div className={`brands-layout ${
                    isBrandFormOpen ? 'brands-layout--with-form' : ''
                }`}>
                    <div className="brands-layout__list">
                        <BrandList
                            brands={brands}
                            onEdit={handleEditBrand}
                            onDelete={handleDeleteBrand}
                        />
                    </div>

                    {isBrandFormOpen && (
                        <aside className="brands-layout__form">
                            <BrandForm
                                brand={selectedBrand}
                                onClose={handleCloseBrandForm}
                            />
                        </aside>
                    )}
                </div>
            )}

            {activeTab === 'collections' && (
                <div className={`brands-layout ${
                    isCollectionFormOpen ? 'brands-layout--with-form' : ''
                }`}>
                    <div className="brands-layout__list">
                        <BrandCollectionList
                            collections={collections}
                            onEdit={handleEditCollection}
                            onDelete={handleDeleteCollection}
                        />
                    </div>

                    {isCollectionFormOpen && (
                        <aside className="brands-layout__form">
                            <BrandCollectionForm
                                collection={selectedCollection}
                                onClose={handleCloseCollectionForm}
                            />
                        </aside>
                    )}
                </div>
            )}
        </main>
    );
}