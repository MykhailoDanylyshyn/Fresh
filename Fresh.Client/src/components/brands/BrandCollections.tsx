import type { BrandCollectionDto } from '../../types/brands';
import BrandCollectionSection from './BrandCollectionSection';

interface BrandCollectionsProps {
  collections: BrandCollectionDto[];
}

export default function BrandCollections({
  collections,
}: BrandCollectionsProps) {
  return (
    <div className="brand-collections">
      {collections.map(collection => (
        <BrandCollectionSection
          key={collection.brandCollectionId}
          collection={collection}
        />
      ))}
    </div>
  );
}