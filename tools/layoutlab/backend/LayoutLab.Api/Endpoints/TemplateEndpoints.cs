using System.Text.Json;
using LayoutLab.Api.Contracts;
using LayoutLab.Api.Data;
using LayoutLab.Api.Models;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace LayoutLab.Api.Endpoints;

public static class TemplateEndpoints
{
    public static IEndpointRouteBuilder MapTemplateEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/templates").WithTags("Templates");

        group.MapGet("/", async (AppDbContext db) =>
            TypedResults.Ok(await db.Templates
                .OrderByDescending(t => t.UpdatedUtc)
                .Select(t => new TemplateSummaryDto(t.Id, t.Name, t.UpdatedUtc))
                .ToListAsync()));

        group.MapGet("/{id:int}", async Task<Results<Ok<TemplateDto>, NotFound>> (int id, AppDbContext db) =>
            await db.Templates.FindAsync(id) is { } template
                ? TypedResults.Ok(ToDto(template))
                : TypedResults.NotFound());

        group.MapPost("/", async Task<Results<Created<TemplateDto>, Conflict<string>, ValidationProblem>> (
            SaveTemplateRequest request, AppDbContext db) =>
        {
            if (Validate(request) is { } problem) return problem;

            if (await db.Templates.AnyAsync(t => t.Name == request.Name))
                return TypedResults.Conflict($"A template named '{request.Name}' already exists.");

            var now = DateTime.UtcNow;
            var template = new LayoutTemplate
            {
                Name = request.Name!,
                LayoutJson = request.LayoutJson!,
                CreatedUtc = now,
                UpdatedUtc = now,
            };
            db.Templates.Add(template);
            await db.SaveChangesAsync();
            return TypedResults.Created($"/api/templates/{template.Id}", ToDto(template));
        });

        group.MapPut("/{id:int}", async Task<Results<Ok<TemplateDto>, NotFound, Conflict<string>, ValidationProblem>> (
            int id, SaveTemplateRequest request, AppDbContext db) =>
        {
            if (Validate(request) is { } problem) return problem;

            var template = await db.Templates.FindAsync(id);
            if (template is null) return TypedResults.NotFound();

            if (await db.Templates.AnyAsync(t => t.Name == request.Name && t.Id != id))
                return TypedResults.Conflict($"A template named '{request.Name}' already exists.");

            template.Name = request.Name!;
            template.LayoutJson = request.LayoutJson!;
            template.UpdatedUtc = DateTime.UtcNow;
            await db.SaveChangesAsync();
            return TypedResults.Ok(ToDto(template));
        });

        group.MapDelete("/{id:int}", async Task<Results<NoContent, NotFound>> (int id, AppDbContext db) =>
        {
            var deleted = await db.Templates.Where(t => t.Id == id).ExecuteDeleteAsync();
            return deleted > 0 ? TypedResults.NoContent() : TypedResults.NotFound();
        });

        return app;
    }

    private static TemplateDto ToDto(LayoutTemplate t) =>
        new(t.Id, t.Name, t.LayoutJson, t.CreatedUtc, t.UpdatedUtc);

    // The layout JSON is opaque to the API (the frontend owns its schema);
    // we only guarantee it parses so the database never holds corrupt documents.
    private static ValidationProblem? Validate(SaveTemplateRequest request)
    {
        var errors = new Dictionary<string, string[]>();

        if (string.IsNullOrWhiteSpace(request.Name))
            errors["name"] = ["Name is required."];
        else if (request.Name.Length > 100)
            errors["name"] = ["Name must be 100 characters or fewer."];

        if (string.IsNullOrWhiteSpace(request.LayoutJson))
            errors["layoutJson"] = ["LayoutJson is required."];
        else
        {
            try
            {
                using var _ = JsonDocument.Parse(request.LayoutJson);
            }
            catch (JsonException)
            {
                errors["layoutJson"] = ["LayoutJson must be valid JSON."];
            }
        }

        return errors.Count > 0 ? TypedResults.ValidationProblem(errors) : null;
    }
}
