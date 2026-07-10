namespace ConfigMigrator.Api.Contracts;

public record ConvertRequest(string? Xml);

public record ConvertResponse(string AppSettingsJson, IReadOnlyList<string> Warnings);
