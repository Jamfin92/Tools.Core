using System.Text.Json;
using ConfigMigrator.Api.Services;

namespace ConfigMigrator.Api.Tests;

public class ConfigConverterTests
{
    private static JsonElement Parse(string json) => JsonDocument.Parse(json).RootElement;

    [Fact]
    public void Converts_appSettings_and_connectionStrings()
    {
        var result = ConfigConverter.Convert("""
            <configuration>
              <appSettings>
                <add key="SiteName" value="Ops Portal" />
                <add key="MaxRetries" value="3" />
              </appSettings>
              <connectionStrings>
                <add name="Default" connectionString="Server=.;Database=Ops;Integrated Security=true" providerName="System.Data.SqlClient" />
              </connectionStrings>
            </configuration>
            """);

        var json = Parse(result.AppSettingsJson);
        Assert.Equal("Ops Portal", json.GetProperty("SiteName").GetString());
        Assert.Equal("3", json.GetProperty("MaxRetries").GetString());
        Assert.Equal("Server=.;Database=Ops;Integrated Security=true",
            json.GetProperty("ConnectionStrings").GetProperty("Default").GetString());
        Assert.Empty(result.Warnings);
    }

    [Fact]
    public void Colon_keys_become_nested_objects()
    {
        var result = ConfigConverter.Convert("""
            <configuration>
              <appSettings>
                <add key="Smtp:Host" value="mail.corp.local" />
                <add key="Smtp:Port" value="25" />
              </appSettings>
            </configuration>
            """);

        var smtp = Parse(result.AppSettingsJson).GetProperty("Smtp");
        Assert.Equal("mail.corp.local", smtp.GetProperty("Host").GetString());
        Assert.Equal("25", smtp.GetProperty("Port").GetString());
    }

    [Fact]
    public void Unconvertible_sections_produce_warnings()
    {
        var result = ConfigConverter.Convert("""
            <configuration>
              <system.web><compilation debug="true" /></system.web>
              <myCustomSection foo="bar" />
            </configuration>
            """);

        Assert.Contains(result.Warnings, w => w.Contains("system.web"));
        Assert.Contains(result.Warnings, w => w.Contains("myCustomSection"));
    }

    [Fact]
    public void Nested_key_conflicting_with_flat_value_stays_flat_with_warning()
    {
        var result = ConfigConverter.Convert("""
            <configuration>
              <appSettings>
                <add key="Cache" value="on" />
                <add key="Cache:Ttl" value="60" />
              </appSettings>
            </configuration>
            """);

        var json = Parse(result.AppSettingsJson);
        Assert.Equal("on", json.GetProperty("Cache").GetString());
        Assert.Equal("60", json.GetProperty("Cache:Ttl").GetString());
        Assert.Contains(result.Warnings, w => w.Contains("Cache:Ttl"));
    }

    [Fact]
    public void Malformed_xml_throws_InvalidConfigException()
    {
        Assert.Throws<InvalidConfigException>(() => ConfigConverter.Convert("<configuration><appSettings>"));
    }

    [Fact]
    public void External_appSettings_file_produces_warning()
    {
        var result = ConfigConverter.Convert("""
            <configuration>
              <appSettings file="Secrets.config">
                <add key="A" value="1" />
              </appSettings>
            </configuration>
            """);

        Assert.Contains(result.Warnings, w => w.Contains("Secrets.config"));
    }
}
