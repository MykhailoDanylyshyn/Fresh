import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useBrands } from '../hooks/useBrands';
import { useLanguage } from '../i18n/LanguageContext';

import './AllBrandsPage.css';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export default function AllBrandsPage() {
  const [activeLetter, setActiveLetter] = useState('A');
  const { t } = useLanguage();

  // Отримання всіх брендів з Backend
  const {
    data: brands = [],
    isLoading,
    isError,
  } = useBrands();

  // Сортування брендів за алфавітом
  const sortedBrands = [...brands].sort((a, b) =>
    a.brandName.localeCompare(b.brandName, 'en', {
      sensitivity: 'base',
    })
  );

  // Визначення першої літери назви бренду
  const getBrandInitial = (name: string) => {
    const firstLetter = name.trim().charAt(0).toUpperCase();

    return /^[A-Z]$/.test(firstLetter) ? firstLetter : '#';
  };

  // Групування всіх брендів за першою літерою
  const brandGroups = sortedBrands.reduce<Record<string, typeof sortedBrands>>(
    (groups, brand) => {
      const letter = getBrandInitial(brand.brandName);

      if (!groups[letter]) {
        groups[letter] = [];
      }

      groups[letter].push(brand);

      return groups;
    },
    {}
  );

  // Літери, для яких є бренди
  const availableLetters = [
    ...ALPHABET,
    '#',
  ].filter(letter => (brandGroups[letter]?.length ?? 0) > 0);

  // Плавна прокрутка до потрібної літери
  const scrollToLetter = (letter: string) => {
    setActiveLetter(letter);

    document
      .getElementById(`brand-letter-${letter}`)
      ?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
  };

  if (isLoading) {
    return <p>{t('brands.loading')}</p>;
  }

  if (isError) {
    return <p>{t('brands.loadError')}</p>;
  }

  return (
    <main className="all-brands-page">

      {/* Заголовок та фільтр */}
      <div className="all-brands-header">
        <h1>{t('brands.titleAll')}</h1>

        <div className="all-brands-filter">
          <label htmlFor="brand-department">
            {t('brands.department')}
          </label>

          <select
            id="brand-department"
            defaultValue="all"
          >
            <option value="all">{t('brands.allDepartments')}</option>
          </select>
        </div>
      </div>

      {/* Алфавітна навігація */}
      <nav className="all-brands-alphabet" aria-label={t('brands.alphabetLabel')}>
        {ALPHABET.map(letter => (
          <button
            key={letter}
            type="button"
            disabled={!availableLetters.includes(letter)}
            className={`all-brands-letter-button ${
              activeLetter === letter ? 'active' : ''
            }`}
            onClick={() => scrollToLetter(letter)}
          >
            {letter}
          </button>
        ))}

        <button
          type="button"
          disabled={!availableLetters.includes('#')}
          className={`all-brands-letter-button ${
            activeLetter === '#' ? 'active' : ''
          }`}
          onClick={() => scrollToLetter('#')}
        >
          #
        </button>
      </nav>

      {/* Усі бренди, згруповані за літерами */}
      <div className="all-brands-groups">
        {availableLetters.map(letter => (
          <section
            key={letter}
            id={`brand-letter-${letter}`}
            className="all-brands-letter-section"
          >
            <div className="all-brands-current-letter">
              {letter}
            </div>

            <div className="all-brands-list">
              {brandGroups[letter].map(brand => (
                <Link
                  key={brand.brandId}
                  to={`/brands/${brand.brandId}`}
                  className="all-brands-list-link"
                >
                  {brand.brandName}
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>

    </main>
  );
}