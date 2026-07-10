using System.Net;
using System.Net.Http.Json;
using ConfigMigrator.Api.Contracts;
using Microsoft.AspNetCore.Mvc.Testing;

namespace ConfigMigrator.Api.Tests;

public class ConvertEndpointTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly HttpClient _client;

    public ConvertEndpointTests(WebApplicationFactory<Program> factory) => _client = factory.CreateClient();

    [Fact]
    public async Task Convert_returns_json_and_warnings()
    {
        var response = await _client.PostAsJsonAsync("/api/convert", new ConvertRequest("""
            <configuration>
              <appSettings><add key="A" value="1" /></appSettings>
              <system.web />
            </configuration>
            """));

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<ConvertResponse>();
        Assert.NotNull(body);
        Assert.Contains("\"A\": \"1\"", body.AppSettingsJson);
        Assert.Contains(body.Warnings, w => w.Contains("system.web"));
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("not xml at all")]
    public async Task Invalid_input_returns_bad_request(string? xml)
    {
        var response = await _client.PostAsJsonAsync("/api/convert", new ConvertRequest(xml));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }
}
