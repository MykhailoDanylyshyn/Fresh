import { useEffect, useState, type FormEvent } from 'react';
import { brandsApi } from '../../api/brandsApi';
import { categoriesApi } from '../../api/categoriesApi';
import { errorText, imageUrl, productsApi } from '../../api/productsApi';
import type { BrandDto } from '../../types/brand';
import type { CategoryDto } from '../../types/category';
import type { Color, Size, Stock, Photo, ProductDetails } from '../../types/product';

interface Props { id?: number; close: (saved: boolean) => void }

export default function ProductForm({ id, close }: Props) {
    const [savedId, setSavedId] = useState(id);
    const [initial, setInitial] = useState<ProductDetails>();
    const [brands, setBrands] = useState<BrandDto[]>([]);
    const [categories, setCategories] = useState<CategoryDto[]>([]);
    const [colors, setColors] = useState<Color[]>([]);
    const [category, setCategory] = useState(0);
    const [options, setOptions] = useState<Size[]>([]);
    const [stocks, setStocks] = useState<Stock[]>([]);
    const [photos, setPhotos] = useState<Photo[]>([]);
    const [removed, setRemoved] = useState<number[]>([]);
    const [files, setFiles] = useState<File[]>([]);
    const [preview, setPreview] = useState<string[]>([]);
    const [ready, setReady] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [partial, setPartial] = useState(false);

    useEffect(() => {
        let current = true;
        Promise.all([brandsApi.getAll(), categoriesApi.getAll(), productsApi.colors(),
            id ? productsApi.get(id) : undefined]).then(([b, c, colors, product]) => {
            if (!current) return;
            setBrands(b); setCategories(c); setColors(colors);
            if (product) {
                setInitial(product);
                setCategory(product.categoryId);
                setStocks(product.sizes.map(({ sizeId, stockQuantity }) => ({ sizeId, stockQuantity })));
                setPhotos(product.images);
            }
            setReady(true);
        }).catch(e => { if (current) setError(errorText(e)); });
        return () => { current = false; };
    }, [id]);

    useEffect(() => {
        if (!category) return;
        let current = true;
        productsApi.sizes(category).then(items => { if (current) setOptions(items); })
            .catch(e => { if (current) setError(errorText(e)); });
        return () => { current = false; };
    }, [category]);

    useEffect(() => () => preview.forEach(url => URL.revokeObjectURL(url)), [preview]);

    function selectPhotos(selected: File[]) {
        const invalid = selected.length > 5 || selected.some(f => !f.size || f.size > 5242880);
        setError(invalid ? 'Виберіть до 5 фото по 5 МіБ.' : '');
        setFiles(selected);
        setPreview(invalid ? [] : selected.map(file => URL.createObjectURL(file)));
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        const productName = String(data.get('name')).trim();
        const productCode = String(data.get('code')).trim();
        if (!productCode || !productName) return setError('Вкажіть назву й артикул.');
        if (!stocks.length) return setError('Оберіть хоча б один розмір.');
        if (files.length > 5 || files.some(f => !f.size || f.size > 5242880))
            return setError('Виберіть до 5 фото по 5 МіБ.');
        setBusy(true);
        setError('');
        let stored = false;
        try {
            const productId = await productsApi.save(savedId, {
                productName, productCode, description: String(data.get('description')).trim(),
                price: Number(data.get('price')), categoryId: category,
                brandId: Number(data.get('brand')), colorId: Number(data.get('color')), sizes: stocks,
            });
            stored = true;
            setSavedId(productId);
            // Нові фото завантажуємо до видалення попередніх.
            if (files.length) {
                const added = await productsApi.upload(productId, files);
                setPhotos(old => [...old, ...added]);
                selectPhotos([]);
                (form.elements.namedItem('photos') as HTMLInputElement).value = '';
            }
            for (const imageId of removed) {
                await productsApi.removePhoto(productId, imageId);
                setRemoved(old => old.filter(x => x !== imageId));
                setPhotos(old => old.filter(x => x.productImageId !== imageId));
            }
            close(true);
        } catch (e) {
            if (stored) setPartial(true);
            setError(errorText(e));
        } finally { setBusy(false); }
    }

    return <form onSubmit={submit}>
        <fieldset className="pa-card" disabled={busy}>
            {!ready ? !error && 'Завантаження…' : <>
                <div className="pa-grid">
                    <label>Назва<input name="name" required maxLength={300} defaultValue={initial?.productName} /></label>
                    <label>Артикул<input name="code" required maxLength={450} defaultValue={initial?.productCode} /></label>
                    <label>Ціна, ₴<input name="price" type="number" step="0.01" min="0" required defaultValue={initial?.price}/></label>
                    <label>Категорія<select required value={category || ''} onChange={e => {
                        setOptions([]); setStocks([]); setCategory(Number(e.target.value)); setError('');
                    }}>
                        <option value="">Оберіть категорію</option>
                        {categories.map(c => <option key={c.categoryId} value={c.categoryId}>{c.categoryName}</option>)}
                    </select></label>
                    <label>Бренд<select required name="brand" defaultValue={initial?.brandId ?? ''}>
                        <option value="">Оберіть бренд</option>
                        {brands.map(b => <option key={b.brandId} value={b.brandId}>{b.brandName}</option>)}
                    </select></label>
                    <label>Колір<select required name="color" defaultValue={initial?.colorId ?? ''}>
                        <option value="">Оберіть колір</option>
                        {colors.map(c => <option key={c.colorId} value={c.colorId}>{c.colorName}</option>)}
                    </select></label>
                </div>
                <label>Опис<textarea name="description" rows={4} defaultValue={initial?.description ?? ''}/></label>
                <h2>Розміри й залишки</h2>
                <select aria-label="Додати розмір" disabled={!options.length} value="" onChange={e =>
                    setStocks([...stocks, { sizeId: Number(e.target.value), stockQuantity: 0 }])}>
                    <option value="" disabled>{!category ? 'Спочатку оберіть категорію' : options.length ? 'Додати розмір' : 'Немає доступних розмірів'}</option>
                    {options.filter(o => !stocks.some(s => s.sizeId === o.sizeId)).map(o =>
                        <option key={o.sizeId} value={o.sizeId}>{o.sizeName}</option>)}
                </select>
                {stocks.map(s => <div key={s.sizeId} className="pa-actions">
                    <label>{options.find(o => o.sizeId === s.sizeId)?.sizeName ?? 'Розмір ' + s.sizeId}
                        <input type="number" aria-label="Залишок" min="0" max="2147483647" required
                            value={Number.isNaN(s.stockQuantity) ? '' : s.stockQuantity}
                            onChange={e => setStocks(stocks.map(row => row === s ? { ...s, stockQuantity: e.target.valueAsNumber } : row))} />
                    </label>
                    <button className="button button--delete" type="button" onClick={() => setStocks(stocks.filter(row => row !== s))}>Прибрати розмір</button>
                </div>)}
                <h2>Фотографії</h2>
                <div className="pa-actions">
                    {photos.map(p => <div key={p.productImageId}>
                        <img src={imageUrl(p.productImageURL)} alt="Фото товару" />
                        <button className="button button--delete" type="button" onClick={() =>
                            setRemoved(removed.includes(p.productImageId) ? removed.filter(x => x !== p.productImageId) : [...removed,p.productImageId])}>
                            {removed.includes(p.productImageId) ? 'Скасувати видалення' : 'Видалити фото'}</button>
                    </div>)}
                </div>
                <label>JPEG, PNG або WebP · до 5 фото по 5 МіБ за раз
                    <input type="file" name="photos" multiple accept="image/jpeg,image/png,image/webp"
                        onChange={e => selectPhotos(Array.from(e.target.files ?? []))}/>
                </label>
                <div className="pa-actions">{preview.map(url => <img key={url} alt="Нове фото" src={url}/>)}</div>
            </>}
            {partial && <strong>Дані товару збережено. Перевірте фото й повторіть збереження.</strong>}
            {error && <p role="alert">{error}</p>}
            <div className="pa-actions">
                {ready && <button className="button button--primary" disabled={busy}>{busy ? 'Збереження…' : 'Зберегти'}</button>}
                <button className="button button--secondary" type="button" onClick={() => close(partial)}>{partial ? 'До списку' : 'Скасувати'}</button>
            </div>
        </fieldset>
    </form>;
}
