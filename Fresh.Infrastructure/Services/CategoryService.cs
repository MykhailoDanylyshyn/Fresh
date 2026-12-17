using AutoMapper;
using Fresh.Application.DTOs;
using Fresh.Application.Interfaces;
using Fresh.Domain.Entities;
using ValidationException = Fresh.Application.Exceptions.ValidationException;

namespace Fresh.Infrastructure.Services;

public class CategoryService(IUnitOfWork database, IMapper mapper)
    : IService<CategoryDTO>
{
    public async Task Create(CategoryDTO categoryDto)
    {
        var category = mapper.Map<Category>(categoryDto);

        await database.Categories.Create(category);
        await database.Save();

        categoryDto.CategoryId = category.CategoryId;
    }

    public async Task Update(CategoryDTO categoryDto)
    {
        var category = new Category
        {
            CategoryId = categoryDto.CategoryId,
            CategoryName = categoryDto.CategoryName
        };

        database.Categories.Update(category);
        await database.Save();
    }


    public async Task Delete(int id)
    {
        var category = await database.Categories.Get(id);

        if (category == null)
            throw new ValidationException("Категорія не знайдена!", nameof(id));

        if (await database.CategoryHasProducts(id))
            throw new InvalidOperationException(
                "Неможливо видалити категорію, оскільки до неї прив'язані товари.");

        if (await database.CategoryHasSizeOptions(id))
            throw new InvalidOperationException(
                "Неможливо видалити категорію, оскільки до неї прив'язані розміри.");

        await database.Categories.Delete(id);
        await database.Save();
    }


    public async Task<CategoryDTO?> Get(int id)
    {
        var category = await database.Categories.Get(id);

        if (category == null)
            throw new ValidationException("Категорія не знайдена!", nameof(id));

        return mapper.Map<CategoryDTO>(category);
    }


    public async Task<IEnumerable<CategoryDTO>> GetAll()
    {
        var categories = await database.Categories.GetAll();

        return mapper.Map<IEnumerable<CategoryDTO>>(categories);
    }
}