using System.Text.Json;
using System.Text.Json.Nodes;
using System.Xml.Linq;

namespace ConfigMigrator.Api.Services;

public record ConversionResult(string AppSettingsJson, IReadOnlyList<string> Warnings);

/// <summary>
/// Converts a .NET Framework web.config/app.config into appsettings.json.
/// v0 scope: appSettings and connectionStrings, with warnings for everything
/// it deliberately leaves behind (system.web, WCF, custom sections, ...).
/// </summary>
public static class ConfigConverter
{
    // Sections that have no appsettings.json equivalent — they move to code,
    // middleware, or the host — so a warning is more honest than silence.
    private static readonly Dictionary<string, string> KnownUnconvertible = new(StringComparer.OrdinalIgnoreCase)
    {
        ["system.web"] = "ASP.NET pipeline settings move to middleware/Program.cs in ASP.NET Core.",
        ["system.webServer"] = "IIS module/handler config moves to web.config-on-IIS or middleware.",
        ["system.serviceModel"] = "WCF config has no direct equivalent; consider CoreWCF or REST/gRPC.",
        ["runtime"] = "Binding redirects are unnecessary with SDK-style projects / .NET Core.",
        ["configSections"] = "Custom section declarations: port each custom section by hand.",
        ["entityFramework"] = "EF6 config moves to DbContext configuration in code.",
    };

    public static ConversionResult Convert(string xml)
    {
        var warnings = new List<string>();
        XDocument doc;
        try
        {
            doc = XDocument.Parse(xml);
        }
        catch (System.Xml.XmlException ex)
        {
            throw new InvalidConfigException($"Not well-formed XML: {ex.Message}");
        }

        var root = doc.Root ?? throw new InvalidConfigException("Empty document.");
        if (!root.Name.LocalName.Equals("configuration", StringComparison.OrdinalIgnoreCase))
            warnings.Add($"Root element is <{root.Name.LocalName}>, expected <configuration> — converting what we can.");

        var output = new JsonObject();

        ConvertAppSettings(root.Element("appSettings"), output, warnings);
        ConvertConnectionStrings(root.Element("connectionStrings"), output, warnings);

        foreach (var section in root.Elements())
        {
            var name = section.Name.LocalName;
            if (name is "appSettings" or "connectionStrings") continue;
            warnings.Add(KnownUnconvertible.TryGetValue(name, out var hint)
                ? $"Section <{name}> not converted. {hint}"
                : $"Section <{name}> not converted (custom/unrecognized) — port it manually.");
        }

        var json = output.ToJsonString(new JsonSerializerOptions { WriteIndented = true });
        return new ConversionResult(json, warnings);
    }

    private static void ConvertAppSettings(XElement? appSettings, JsonObject output, List<string> warnings)
    {
        if (appSettings is null) return;

        if (appSettings.Attribute("file") is { } file)
            warnings.Add($"appSettings file=\"{file.Value}\" overlay not merged — convert that file separately.");
        if (appSettings.Attribute("configSource") is { } source)
            warnings.Add($"appSettings configSource=\"{source.Value}\" not inlined — convert that file separately.");

        foreach (var add in appSettings.Elements("add"))
        {
            var key = add.Attribute("key")?.Value;
            var value = add.Attribute("value")?.Value ?? "";
            if (string.IsNullOrWhiteSpace(key))
            {
                warnings.Add("Skipped an appSettings <add> with no key attribute.");
                continue;
            }
            SetNested(output, key, value, warnings);
        }

        if (appSettings.Elements("remove").Any() || appSettings.Elements("clear").Any())
            warnings.Add("appSettings <remove>/<clear> entries dropped — appsettings.json layering handles overrides instead.");
    }

    private static void ConvertConnectionStrings(XElement? connectionStrings, JsonObject output, List<string> warnings)
    {
        if (connectionStrings is null) return;

        var target = new JsonObject();
        foreach (var add in connectionStrings.Elements("add"))
        {
            var name = add.Attribute("name")?.Value;
            var value = add.Attribute("connectionString")?.Value ?? "";
            if (string.IsNullOrWhiteSpace(name))
            {
                warnings.Add("Skipped a connectionStrings <add> with no name attribute.");
                continue;
            }
            target[name] = value;
            if (add.Attribute("providerName") is { } provider &&
                !provider.Value.Contains("SqlClient", StringComparison.OrdinalIgnoreCase))
                warnings.Add($"Connection \"{name}\" used provider {provider.Value} — pick the matching ADO.NET/EF Core provider package.");
        }
        if (target.Count > 0) output["ConnectionStrings"] = target;
    }

    /// <summary>
    /// The .NET config binder treats ':' as hierarchy, so "Smtp:Host" becomes
    /// { "Smtp": { "Host": ... } }. Falls back to the flat key on conflict.
    /// </summary>
    private static void SetNested(JsonObject output, string key, string value, List<string> warnings)
    {
        var parts = key.Split(':', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        if (parts.Length <= 1)
        {
            if (output.ContainsKey(key))
                warnings.Add($"Duplicate appSettings key \"{key}\" — last value wins (same as Framework behavior).");
            output[key] = value;
            return;
        }

        var node = output;
        for (var i = 0; i < parts.Length - 1; i++)
        {
            if (node[parts[i]] is JsonObject child)
            {
                node = child;
            }
            else if (node.ContainsKey(parts[i]))
            {
                warnings.Add($"Key \"{key}\" conflicts with a plain value at \"{parts[i]}\" — kept flat.");
                output[key] = value;
                return;
            }
            else
            {
                var created = new JsonObject();
                node[parts[i]] = created;
                node = created;
            }
        }
        node[parts[^1]] = value;
    }
}

public class InvalidConfigException(string message) : Exception(message);
