namespace LayoutLab.Api.Models;

public class LayoutTemplate
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public required string LayoutJson { get; set; }
    public DateTime CreatedUtc { get; set; }
    public DateTime UpdatedUtc { get; set; }
}
