using System.ComponentModel.DataAnnotations;

namespace Fresh.Application.DTOs;

public sealed record UpdateProfileRequestDto(
    string FirstName,
    string LastName,
    string Phone,
    string Country,
    string City,
    string Street,
    string Building,
    string? Apartment,
    string PostalCode
);