using LayoutLab.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace LayoutLab.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<LayoutTemplate> Templates => Set<LayoutTemplate>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<LayoutTemplate>(entity =>
        {
            entity.Property(t => t.Name).HasMaxLength(100);
            entity.HasIndex(t => t.Name).IsUnique();
            entity.Property(t => t.LayoutJson).HasColumnType("TEXT");
        });
    }
}
