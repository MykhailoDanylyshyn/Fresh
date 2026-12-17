using AutoMapper;
using Fresh.Application.DTOs;
using Fresh.Application.Interfaces;
using Fresh.Domain.Entities;
using ValidationException = Fresh.Application.Exceptions.ValidationException;

namespace Fresh.Infrastructure.Services;

public class BrandCollectionService(IUnitOfWork database, IMapper mapper)
    : IBrandCollectionService
{
    // Створення колекції брендів
    public async Task Create(BrandCollectionDTO collectionDto)
    {
        var collection = mapper.Map<BrandCollection>(collectionDto);

        await database.BrandCollections.Create(collection);
        await database.Save();

        collectionDto.BrandCollectionId = collection.BrandCollectionId;
    }

    // Оновлення колекції брендів
    public async Task Update(BrandCollectionDTO collectionDto)
    {
        var collection = await database.BrandCollections.Get(
            collectionDto.BrandCollectionId);

        if (collection == null)
            throw new ValidationException("Колекцію не знайдено!",
                nameof(collectionDto.BrandCollectionId));

        collection.CollectionName = collectionDto.CollectionName;
        collection.ShowInNavigation = collectionDto.ShowInNavigation;
        collection.ShowOnBrandsPage = collectionDto.ShowOnBrandsPage;

        database.BrandCollections.Update(collection);
        await database.Save();
    }

    // Видалення колекції брендів
    public async Task Delete(int id)
    {
        var collection = await database.BrandCollections.Get(id);

        if (collection == null)
            throw new ValidationException("Колекцію не знайдено!", nameof(id));

        await database.BrandCollections.Delete(id);
        await database.Save();
    }

    // Отримання колекції разом із брендами
    public async Task<BrandCollectionDTO?> Get(int id)
    {
        var collection = await database.BrandCollections.GetWithBrands(id);

        if (collection == null)
            throw new ValidationException("Дані відсутні!", nameof(id));

        return mapper.Map<BrandCollectionDTO>(collection);
    }

    // Отримання всіх колекцій разом із брендами
    public async Task<IEnumerable<BrandCollectionDTO>> GetAll()
    {
        var collections = await database.BrandCollections.GetAllWithBrands();

        return mapper.Map<IEnumerable<BrandCollectionDTO>>(collections);
    }

    // Додавання бренду до колекції
    public async Task AddBrand(int collectionId, int brandId)
    {
        var collection = await database.BrandCollections.Get(collectionId);

        if (collection == null)
            throw new ValidationException("Колекцію не знайдено!", nameof(collectionId));

        var brand = await database.Brands.Get(brandId);

        if (brand == null)
            throw new ValidationException("Бренд не знайдено!", nameof(brandId));

        if (await database.BrandIsInCollection(collectionId, brandId))
        {
            throw new InvalidOperationException(
                "Цей бренд уже додано до колекції.");
        }

        var relation = new BrandCollectionBrand
        {
            BrandId = brandId,
            BrandCollectionId = collectionId
        };

        await database.BrandCollectionBrands.Create(relation);
        await database.Save();
    }


    // Видалення бренду з колекції
    public async Task RemoveBrand(int collectionId, int brandId)
    {
        var collection = await database.BrandCollections.Get(collectionId);

        if (collection == null)
            throw new ValidationException("Колекцію не знайдено!", nameof(collectionId));

        var brand = await database.Brands.Get(brandId);

        if (brand == null)
            throw new ValidationException("Бренд не знайдено!", nameof(brandId));

        if (!await database.BrandIsInCollection(collectionId, brandId))
        {
            throw new ValidationException(
                "Цей бренд не належить до цієї колекції!",
                nameof(brandId));
        }

        await database.BrandCollections.RemoveBrand(collectionId, brandId);
        await database.Save();
    }
}