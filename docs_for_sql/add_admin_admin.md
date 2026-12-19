USE [FreshDB];
GO

IF NOT EXISTS (
    SELECT 1 FROM dbo.Users
    WHERE [Login] = N'admin'
       OR Email = N'admin@fresh.local'
)
BEGIN
    INSERT INTO dbo.Users
    (
        [Role],
        FirstName,
        LastName,
        [Login],
        Email,
        Phone,
        [Password],
        Salt,
        CreatedAt,
        IsActive,
        Country,
        City,
        Street,
        Building,
        Apartment,
        PostalCode
    )
    VALUES
    (
        0,
        N'Admin',
        N'Fresh',
        N'admin',
        N'admin@fresh.local',
        N'+380000000000',
        N'KBdKHjEM125vDcrAyhPVdXPgBtRvxZSktwmm/ZJ8Muo=',
        N'2PKRaG8Eapf+Eb18WL+1uQ==',
        GETUTCDATE(),
        1,
        N'Україна',
        N'Київ',
        N'Тестова',
        N'1',
        NULL,
        N'01001'
    );

    PRINT N'Адміністратора створено';
END
ELSE
BEGIN
    PRINT N'Користувач уже існує. Дані не змінено.';
END;
GO

SELECT UserId, [Login], Email, [Role], IsActive
FROM dbo.Users
WHERE [Login] = N'admin';