using AutoMapper;
using Fresh.Application.DTOs;
using Fresh.Application.Interfaces;
using Fresh.Domain.Entities;
using ValidationException = Fresh.Application.Exceptions.ValidationException;

namespace Fresh.Infrastructure.Services;

public class BrandService(IUnitOfWork database, IMapper mapper)
    : IService<BrandDTO>
{
    public async Task Create(BrandDTO brandDto)
    {
        var brand = mapper.Map<Brand>(brandDto);

        await database.Brands.Create(brand);
        await database.Save();

        brandDto.BrandId = brand.BrandId;
    }

    public async Task Update(BrandDTO brandDto)
    {
        var brand = new Brand
        {
            BrandId = brandDto.BrandId,
            BrandName = brandDto.BrandName,
            ImageUrl = brandDto.ImageUrl,
            VideoUrl = brandDto.VideoUrl
        };

        database.Brands.Update(brand);
        await database.Save();
    }


    public async Task Delete(int id)
    {
        var brand = await database.Brands.Get(id);

        if (brand == null)
            throw new ValidationException("Бренд не найден!", nameof(id));

        if (brand.Products.Any())
            throw new InvalidOperationException(
                "Неможливо видалити бренд, оскільки до нього прив'язані товари.");

        if (brand.BrandCollections.Any())
            throw new InvalidOperationException(
                "Неможливо видалити бренд, оскільки він входить до колекцій.");

        await database.Brands.Delete(id);
        await database.Save();
    }


    public async Task<BrandDTO?> Get(int id)
    {
        var brand = await database.Brands.Get(id);

        if (brand == null)
            throw new ValidationException("Дані відсутні!", nameof(id));

        return mapper.Map<BrandDTO>(brand);
    }


    public async Task<IEnumerable<BrandDTO>> GetAll()
    {
        var brands = await database.Brands.GetAll();

        return mapper.Map<IEnumerable<BrandDTO>>(brands);
    }
}