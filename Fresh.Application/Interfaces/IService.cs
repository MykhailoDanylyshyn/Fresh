using Fresh.Application.DTOs;

namespace Fresh.Application.Interfaces
{
    public interface IService<TDto>
    {
        Task Create(TDto dto);
        Task Update(TDto dto);
        Task Delete(int id);

        Task<TDto?> Get(int id);
        Task<IEnumerable<TDto>> GetAll();
    }
}

