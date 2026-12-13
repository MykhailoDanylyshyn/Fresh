using AutoMapper;
using Fresh.Application.DTOs;
using Fresh.Domain.Entities;


namespace Fresh.Application.Profiles;

public class FreshProfile : Profile
{
    public FreshProfile()
    {
        CreateMap<Brand, BrandDTO>().ReverseMap();
        CreateMap<Category, CategoryDTO>().ReverseMap();
        CreateMap<BrandCollection, BrandCollectionDTO>()
       .ForMember(dest => dest.Brands,
        opt => opt.MapFrom(src => src.Brands.Select(bcb => bcb.Brand)));

        CreateMap<BrandCollectionDTO, BrandCollection>()
            .ForMember(dest => dest.Brands, opt => opt.Ignore());

    }
}