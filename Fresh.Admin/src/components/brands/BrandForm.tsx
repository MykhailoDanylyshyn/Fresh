import {
    useState,
    useContext,
    useEffect,
    type FormEvent,
} from 'react';

import Swal from 'sweetalert2';

import { BrandsContext } from '../../context/BrandsContext';
import { brandsApi } from '../../api/brandsApi';
import type { BrandDto } from '../../types/brand';

interface BrandFormProps {
    brand?: BrandDto | null;
    onClose: () => void;
}

export function BrandForm({ brand, onClose }: BrandFormProps) {
    // Отримуємо функції керування брендами з Context
    const context = useContext(BrandsContext);

    if (!context) {
        throw new Error(
            'BrandForm повинен використовуватися всередині BrandsProvider'
        );
    }

    const { addBrand, updateBrand } = context;

    // Стан полів форми
    const [brandName, setBrandName] = useState('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    // Заповнюємо форму під час редагування
    useEffect(() => {
        setBrandName(brand?.brandName ?? '');
        setImageFile(null);
        setVideoFile(null);
    }, [brand]);

    // Збереження бренду
    const submit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (brandName.trim().length < 2 || brandName.trim().length > 100) {
            await Swal.fire({
                icon: 'warning',
                title: 'Некоректна назва бренду',
                text: 'Назва повинна містити від 2 до 100 символів.',
            });
            return;
        }

        // Перевіряємо формат та розмір зображення
        if (imageFile) {
            const allowedImages = ['.jpg', '.jpeg', '.png', '.webp'];

            const extension = imageFile.name
                .substring(imageFile.name.lastIndexOf('.'))
                .toLowerCase();

            if (!allowedImages.includes(extension)) {
                await Swal.fire({
                    icon: 'warning',
                    title: 'Недопустимий формат зображення',
                });
                return;
            }

            if (imageFile.size > 5 * 1024 * 1024) {
                await Swal.fire({
                    icon: 'warning',
                    title: 'Зображення перевищує 5 МБ',
                });
                return;
            }
        }

        // Перевіряємо формат та розмір відео
        if (videoFile) {
            const allowedVideos = ['.mp4', '.webm'];

            const extension = videoFile.name
                .substring(videoFile.name.lastIndexOf('.'))
                .toLowerCase();

            if (!allowedVideos.includes(extension)) {
                await Swal.fire({
                    icon: 'warning',
                    title: 'Недопустимий формат відео',
                });
                return;
            }

            if (videoFile.size > 100 * 1024 * 1024) {
                await Swal.fire({
                    icon: 'warning',
                    title: 'Відео перевищує 100 МБ',
                });
                return;
            }
        }

        try {
            setIsSaving(true);

            // Зберігаємо попередні шляхи, якщо нові файли не обрано
            let imageUrl = brand?.imageUrl ?? null;
            let videoUrl = brand?.videoUrl ?? null;

            // Завантажуємо нове зображення
            if (imageFile) {
                imageUrl = await brandsApi.uploadImage(imageFile);
            }

            // Завантажуємо нове відео
            if (videoFile) {
                videoUrl = await brandsApi.uploadVideo(videoFile);
            }

            // Оновлюємо існуючий бренд
            if (brand) {
                await updateBrand({
                    ...brand,
                    brandName: brandName.trim(),
                    imageUrl,
                    videoUrl,
                });
            } else {
                // Створюємо новий бренд
                await addBrand({
                    brandName: brandName.trim(),
                    imageUrl,
                    videoUrl,
                });
            }

            await Swal.fire({
                icon: 'success',
                title: brand ? 'Бренд оновлено' : 'Бренд додано',
                timer: 1500,
                showConfirmButton: false,
            });

            onClose();
        } catch (error) {
            console.error('Помилка збереження бренду:', error);

            await Swal.fire({
                icon: 'error',
                title: 'Помилка',
                text: 'Не вдалося зберегти бренд.',
            });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <section className="brand-form-card">
            <div className="brand-form-card__header">
                <p className="brand-form-card__eyebrow">
                    {brand ? 'Редагування' : 'Новий запис'}
                </p>

                <h2>
                    {brand ? 'Редагувати бренд' : 'Додати бренд'}
                </h2>

                <p className="brand-form-card__description">
                    Заповніть інформацію про бренд та додайте медіафайли.
                </p>
            </div>

            <form className="brand-form" onSubmit={submit}>
                <div className="brand-form__field">
                    <label htmlFor="brandName">
                        Назва бренду
                    </label>

                    <input
                        id="brandName"
                        className="brand-form__input"
                        type="text"
                        placeholder="Наприклад, Nike"
                        value={brandName}
                        onChange={e => setBrandName(e.target.value)}
                        minLength={2}
                        maxLength={100}
                        required
                    />
                </div>

                <div className="brand-form__field">
                    <label htmlFor="brandImage">
                        Зображення бренду
                    </label>

                    {brand?.imageUrl && !imageFile && (
                        <p className="brand-form__current-file">
                            Поточне зображення збережено
                        </p>
                    )}

                    <input
                        id="brandImage"
                        className="brand-form__file"
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp"
                        onChange={e =>
                            setImageFile(e.target.files?.[0] ?? null)
                        }
                    />

                    <p className="brand-form__hint">
                        JPG, PNG або WEBP. Максимум 5 МБ.
                    </p>

                    {imageFile && (
                        <p className="brand-form__selected-file">
                            Обрано: {imageFile.name}
                        </p>
                    )}
                </div>

                <div className="brand-form__field">
                    <label htmlFor="brandVideo">
                        Відео бренду
                    </label>

                    {brand?.videoUrl && !videoFile && (
                        <p className="brand-form__current-file">
                            Поточне відео збережено
                        </p>
                    )}

                    <input
                        id="brandVideo"
                        className="brand-form__file"
                        type="file"
                        accept=".mp4,.webm"
                        onChange={e =>
                            setVideoFile(e.target.files?.[0] ?? null)
                        }
                    />

                    <p className="brand-form__hint">
                        MP4 або WEBM. Максимум 100 МБ.
                    </p>

                    {videoFile && (
                        <p className="brand-form__selected-file">
                            Обрано: {videoFile.name}
                        </p>
                    )}
                </div>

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