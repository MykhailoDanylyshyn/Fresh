import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import { errorText, imageUrl, productsApi } from '../api/productsApi';
import type { Catalog, ProductRow } from '../types/product';
import ProductForm from '../components/products/ProductForm';
import './BrandsPage.css';
import './ProductsPage.css';

export default function ProductsPage() {
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [catalog, setCatalog] = useState<Catalog>();
    const [editor, setEditor] = useState<number | 'new'>();
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [revision, refresh] = useState(0);

    useEffect(() => {
        if (editor) return;
        let current = true;
        productsApi.list(page, search).then(data => {
            if (!current) return;
            if (page > 1 && !data.products.length) setPage(1);
            else { setError(''); setCatalog(data); }
        }).catch(e => { if (current) { setCatalog(undefined); setError(errorText(e)); } });
        return () => { current = false; };
    }, [page, search, editor, revision]);

    async function remove(row: ProductRow) {
        const result = await Swal.fire({
            title: 'Видалити товар?', text: row.productName + ' · ' + row.productCode,
            icon: 'warning', showCancelButton: true, focusCancel: true,
            confirmButtonText: 'Видалити', cancelButtonText: 'Скасувати', confirmButtonColor: '#b53232',
        });
        if (!result.isConfirmed) return;
        setBusy(true);
        setError('');
        try {
            await productsApi.remove(row.productId);
            refresh(n => n + 1);
        } catch (e) { setError(errorText(e)); }
        finally { setBusy(false); }
    }

    return <main className="brands-page product-admin">
        <div className="brands-page__header">
            <div><p className="brands-page__eyebrow">Fresh / Каталог</p>
                <h1>{editor === 'new' ? 'Новий товар' : editor ? 'Редагування товару' : 'Товари'}</h1></div>
            {!editor && <div className="pa-actions">
                <button disabled={busy} className="button button--primary" onClick={() => setEditor('new')}>+ Додати товар</button>
            </div>}
        </div>
        {error && !editor && <p role="alert">{error}</p>}
        {editor ? <ProductForm id={editor === 'new' ? undefined : editor}
            close={saved => {
                if (saved && editor === 'new') { setSearch(''); setPage(1); }
                setCatalog(undefined); setError(''); setEditor(undefined);
            }} /> : <>
            <form key={search} className="pa-actions" onSubmit={e => {
                e.preventDefault(); setPage(1);
                setSearch(String(new FormData(e.currentTarget).get('search')).trim());
                refresh(n => n + 1);
            }}>
                <input type="search" name="search" aria-label="Пошук" placeholder="Назва, артикул або бренд" defaultValue={search} />
                <button className="button button--secondary">Знайти</button>
                {search && <button type="button" className="button button--secondary" onClick={() => {setSearch(''); setPage(1);}}>Скинути</button>}
            </form>
            {!catalog ? !error && <p>Завантаження…</p> : <>
                <p>Знайдено товарів · {catalog.totalCount}</p>
                <div className="brand-table-wrapper"><table className="brand-table">
                    <thead><tr>{['Фото','Назва й артикул','Категорія','Бренд','Колір','Ціна, ₴','Дії'].map(x => <th key={x}>{x}</th>)}</tr></thead>
                    <tbody>{catalog.products.map(row => <tr key={row.productId}>
                        <td>{row.mainImageUrl ? <img src={imageUrl(row.mainImageUrl)} alt="" /> : '—'}</td>
                        <td><strong>{row.productName}</strong><br/>{row.productCode}</td>
                        <td>{row.categoryName}</td><td>{row.brandName}</td><td>{row.colorName}</td>
                        <td>{row.price.toFixed(2)}</td>
                        <td><div className="pa-actions">
                            <button disabled={busy} className="button button--edit" onClick={() => setEditor(row.productId)}>Редагувати</button>
                            <button disabled={busy} className="button button--delete" onClick={() => remove(row)}>Видалити</button>
                        </div></td>
                    </tr>)}</tbody>
                </table></div>
                {catalog.totalPages > 1 && <div className="pa-actions pa-pager">
                    <button className="button button--secondary" disabled={page === 1} onClick={() => setPage(page-1)}>Назад</button>
                    {page} / {catalog.totalPages}
                    <button className="button button--secondary" disabled={page >= catalog.totalPages} onClick={() => setPage(page+1)}>Далі</button>
                </div>}
            </>}
        </>}
    </main>;
}
