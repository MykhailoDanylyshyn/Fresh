namespace Fresh.Application.DTOs;

public sealed record RegisterRequest(
    string FirstName,
    string LastName,
    string Login,
    string Email,
    string Phone,
    string Password,
    string Country = "",
    string City = "",
    string Street = "",
    string Building = "",
    string? Apartment = null,
    string PostalCode = ""
);