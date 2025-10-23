using AutoMapper;
using VibeWorkspace.API.DTOs;
using VibeWorkspace.Core.DTOs;
using VibeWorkspace.Core.Models;

namespace VibeWorkspace.API.Mapping;

public class MappingProfile : Profile
{
    public MappingProfile()
    {
        // Student mappings
        CreateMap<Student, StudentDto>()
            .ForMember(dest => dest.TotalSessions, opt => opt.MapFrom(src => src.Sessions.Count))
            .ForMember(dest => dest.TotalSpent, opt => opt.MapFrom(src => src.Sessions.Sum(s => s.TotalCost)));
        
        CreateMap<CreateStudentDto, Student>();
        CreateMap<UpdateStudentDto, Student>();

        // Session mappings
        CreateMap<Session, SessionDto>()
            .ForMember(dest => dest.StudentName, opt => opt.MapFrom(src => src.Student.Name))
            .ForMember(dest => dest.Sales, opt => opt.MapFrom(src => src.Sales));

        // Product mappings
        CreateMap<Product, ProductDto>()
            .ForMember(dest => dest.TotalValue, opt => opt.MapFrom(src => src.BuyPrice * src.StockQuantity));
        
        CreateMap<CreateProductDto, Product>();
        CreateMap<UpdateProductDto, Product>();

        // Sale mappings
        CreateMap<Sale, SaleDto>()
            .ForMember(dest => dest.ProductName, opt => opt.MapFrom(src => src.Product.Name));

        // Expense mappings
        CreateMap<Expense, ExpenseDto>()
            .ForMember(dest => dest.CategoryName, opt => opt.MapFrom(src => src.Category.Name));
        
        CreateMap<CreateExpenseDto, Expense>();
        CreateMap<UpdateExpenseDto, Expense>();

        // ExpenseCategory mappings
        CreateMap<ExpenseCategory, ExpenseCategoryDto>();
        CreateMap<CreateExpenseCategoryDto, ExpenseCategory>();
        CreateMap<UpdateExpenseCategoryDto, ExpenseCategory>();

        // User mappings
        CreateMap<User, LoginResponseDto>()
            .ForMember(dest => dest.Token, opt => opt.Ignore())
            .ForMember(dest => dest.ExpiresAt, opt => opt.Ignore());
    }
}
