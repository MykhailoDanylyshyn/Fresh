using AutoMapper;
using Fresh.Application.DTOs;
using Fresh.Domain.Entities;


namespace Fresh.Application.Profiles;

public class FreshProfile : Profile
{
    public FreshProfile()
    {
        CreateMap<Brand, BrandDTO>();
        CreateMap<Category, CategoryDTO>();


    }
}