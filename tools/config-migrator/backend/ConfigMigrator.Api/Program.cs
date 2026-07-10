using ConfigMigrator.Api.Contracts;
using ConfigMigrator.Api.Services;
using Microsoft.AspNetCore.Http.HttpResults;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options => options.AddPolicy("vite", policy =>
    policy.WithOrigins("http://localhost:5173").AllowAnyHeader().AllowAnyMethod()));

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("vite");

app.MapPost("/api/convert", Results<Ok<ConvertResponse>, ValidationProblem> (ConvertRequest request) =>
{
    if (string.IsNullOrWhiteSpace(request.Xml))
        return TypedResults.ValidationProblem(new Dictionary<string, string[]>
        {
            ["xml"] = ["Paste a web.config or app.config document."],
        });

    try
    {
        var result = ConfigConverter.Convert(request.Xml);
        return TypedResults.Ok(new ConvertResponse(result.AppSettingsJson, result.Warnings));
    }
    catch (InvalidConfigException ex)
    {
        return TypedResults.ValidationProblem(new Dictionary<string, string[]> { ["xml"] = [ex.Message] });
    }
}).WithTags("Convert");

// Serve the built frontend (vite build emits into wwwroot/) so a single
// `dotnet run` hosts app + API — same pattern as LayoutLab.
app.UseDefaultFiles();
app.UseStaticFiles();
app.MapFallbackToFile("index.html");

app.Run();

public partial class Program { } // exposes the entry point to WebApplicationFactory in tests
