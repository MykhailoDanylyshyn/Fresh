# Fresh після клонування · Microsoft SQL Server

Потрібні .NET SDK 10, SQL Server Express, SSMS і Node.js 22.12+. Команди виконуйте у Windows PowerShell з папки, де лежить Fresh.slnx.

## 1. Особистий конфіг

Залиште спільні appsettings.json і appsettings.Development.example.json без змін. Якщо Fresh.WebApi/appsettings.Development.json уже працює, збережіть його і переходьте до БД. Інакше запустіть блок один раз. Він створить локальний файл з випадковим JWT-ключем. Для локального SQL Express з автентифікацією Windows нічого змінювати не потрібно. Для іншого екземпляра замініть .\SQLEXPRESS у команді на ім’я сервера з SSMS.

~~~powershell
$localFile = 'Fresh.WebApi/appsettings.Development.json'
if (Test-Path $localFile) {
    Write-Host 'Local configuration already exists.'
} else {
    $config = Get-Content -Raw Fresh.WebApi/appsettings.Development.example.json | ConvertFrom-Json
    $server = '.\SQLEXPRESS'
    $config.ConnectionStrings.DefaultConnection = "Server=$server;Database=FreshDB;Trusted_Connection=True;TrustServerCertificate=True;"
    $bytes = New-Object byte[] 48
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    $rng.GetBytes($bytes)
    $rng.Dispose()
    $config.JwtSettings.SecretKey = [Convert]::ToBase64String($bytes)
    $config | ConvertTo-Json -Depth 4 | Out-File -Encoding utf8 -NoClobber -FilePath $localFile
}
~~~

У PowerShell пишіть одну зворотну скісну риску, у JSON дві. Локальний файл і резервні копії БД не додавайте в Git. Змінні середовища ConnectionStrings__DefaultConnection та JwtSettings__SecretKey мають пріоритет над файлом. Перевірте їх, якщо API підключається до іншої бази.

## 2. Схема FreshDB

Файли .mdf або .bak для чистого запуску не потрібні. Увімкніть службу SQL Server. Для нової БД потрібен дозвіл на створення бази. Встановіть інструмент один раз, якщо його ще немає.

~~~powershell
dotnet tool install --global dotnet-ef --version 10.0.16
~~~

У тому самому терміналі задайте середовище і зберіть проєкт.

~~~powershell
$env:DOTNET_ENVIRONMENT = 'Development'
$env:ASPNETCORE_ENVIRONMENT = 'Development'
dotnet build Fresh.slnx
~~~

- Якщо база вже має всі 7 міграцій і дані, виконайте лише docs/sql/03-check.sql в SSMS і переходьте до запуску.
- Для старої бази зробіть резервну копію і звірте історію міграцій за README.md. Якщо історії розходяться, зупиніться до узгодження з командою.
- Для нової бази або після перевірки сумісності старої застосуйте міграції.

~~~powershell
dotnet ef database update --project Fresh.Infrastructure --startup-project Fresh.WebApi
~~~

## 3. Дані

Якщо товари вже є, пропустіть 01. Якщо колекції вже є, пропустіть 02. Для частково заповнених таблиць перевірте дані перед імпортом.

Для нової бази відкрийте SSMS, підключіться до того самого сервера. По черзі виконайте кожен файл цілком у власному вікні. У разі помилок зупиніться.
   - docs/sql/01-products.sql — перевірте з @DryRun = 1, потім повторіть з @DryRun = 0. Очікується 160 товарів та 479 зовнішніх адрес фото.
   - docs/sql/02-brands.sql — перевірте з @Apply = 0, потім повторіть з @Apply = 1. Потрібні порожні таблиці колекцій і зв’язків. Зіставлення брендів виконується за назвою. Очікується 8 колекцій та 54 зв’язки.
   - docs/sql/03-check.sql — звірте кількості. Якщо дані вже імпортовані, виконайте тільки перевірку. Перед оновленням наявної бази зробіть резервну копію. Скрипти не створюють облікових записів.

## 4. Запуск

У тому самому терміналі виконайте `dotnet dev-certs https --trust`, потім `dotnet run --project Fresh.WebApi --launch-profile https`. Перевірте https://localhost:7154/api/products. Для фото товарів потрібен інтернет. Для банера та фото брендів потрібні файли Fresh.WebApi/wwwroot/uploads/brands.

У двох окремих терміналах у Fresh.Client та Fresh.Admin виконайте `npm ci`, потім `npm run dev`. Очікувані порти 5173 та 5174.

## Доступ до товарів

Зареєструйте власний тестовий акаунт у Fresh.Client через /register. У локальній БД адміністратор може призначити цьому акаунту роль Admin (0). У SSMS спочатку перевірте UserId та Email. Підставте свої значення в обидві умови UPDATE. Не запускайте для чужого акаунта.

~~~sql
USE [FreshDB];
SELECT UserId, Email, [Role] FROM dbo.Users WHERE Email = N'admin@example.test';
-- Замініть 0 на отриманий UserId і вкажіть ту саму пошту
UPDATE dbo.Users SET [Role] = 0
WHERE UserId = 0 AND Email = N'admin@example.test' AND [Role] = 1;
SELECT @@ROWCOUNT AS UpdatedUsers;
~~~

Має змінитися один запис. Після зміни ролі увійдіть заново в http://localhost:5174/products. Роль потрапляє в JWT під час входу. Для звичайних користувачів залишається Customer (1). Немає спільного пароля адміністратора.
