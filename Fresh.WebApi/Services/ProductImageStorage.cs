using System.Text.RegularExpressions;
using Fresh.Application.Interfaces;
using SkiaSharp;

namespace Fresh.WebApi.Services;

public sealed class ProductImageStorage(IWebHostEnvironment env, ILogger<ProductImageStorage> logger)
    : IProductImageStorage
{
    private string FullPath(string url) => Path.Combine(env.WebRootPath, url.TrimStart('/'));

    public async Task<string> Save(int productId, Stream stream, string extension)
    {
        var ext = extension.ToLowerInvariant();
        var expected = ext switch
        {
            ".jpg" or ".jpeg" => SKEncodedImageFormat.Jpeg,
            ".png" => SKEncodedImageFormat.Png,
            ".webp" => SKEncodedImageFormat.Webp,
            _ => throw new ArgumentException("Дозволено JPEG, PNG та WebP.")
        };
        var url = $"/uploads/products/{productId}/{Guid.NewGuid():N}{ext}";
        try
        {
            using var buffer = new MemoryStream();
            await stream.CopyToAsync(buffer);
            using var data = SKData.CreateCopy(buffer.ToArray());
            using var codec = SKCodec.Create(data);
            if (codec == null || codec.EncodedFormat != expected ||
                (long)codec.Info.Width * codec.Info.Height > 20000000)
                throw new ArgumentException("Невірний формат або зображення перевищує 20 Мп.");
            using var bitmap = new SKBitmap(codec.Info.Width, codec.Info.Height);
            if (codec.GetPixels(bitmap.Info, bitmap.GetPixels()) != SKCodecResult.Success)
                throw new ArgumentException("Не вдалося прочитати фото.");
            var path = FullPath(url);
            Directory.CreateDirectory(Path.GetDirectoryName(path)!);
            await using var output = File.Create(path);
            await output.WriteAsync(buffer.ToArray());
            return url;
        }
        catch
        {
            Remove(url);
            throw;
        }
    }

    public void Remove(string url)
    {
        // Видаляємо тільки файли, створені цим сервісом.
        if (!Regex.IsMatch(url, @"\A/uploads/products/[0-9]+/[a-f0-9]{32}\.(jpg|jpeg|png|webp)\z")) return;
        try { File.Delete(FullPath(url)); }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            logger.LogWarning(ex, "Не вдалося видалити {Url}", url);
        }
    }
}
