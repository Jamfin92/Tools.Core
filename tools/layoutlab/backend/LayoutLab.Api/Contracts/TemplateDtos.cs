namespace LayoutLab.Api.Contracts;

public record TemplateSummaryDto(int Id, string Name, DateTime UpdatedUtc);

public record TemplateDto(int Id, string Name, string LayoutJson, DateTime CreatedUtc, DateTime UpdatedUtc);

public record SaveTemplateRequest(string? Name, string? LayoutJson);
