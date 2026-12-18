using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Infraestructure.Migrations
{
    /// <inheritdoc />
    public partial class AddGrade : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Grades",
                columns: table => new
                {
                    IdNota = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    IdEstudiante = table.Column<int>(type: "int", nullable: false),
                    IdMateria = table.Column<int>(type: "int", nullable: false),
                    IdMesAcademico = table.Column<int>(type: "int", nullable: false),
                    Nota = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    Activo = table.Column<string>(type: "nvarchar(1)", nullable: false),
                    IsDelete = table.Column<string>(type: "nvarchar(1)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Grades", x => x.IdNota);
                    table.ForeignKey(
                        name: "FK_Grades_AcademicMonths_IdMesAcademico",
                        column: x => x.IdMesAcademico,
                        principalTable: "AcademicMonths",
                        principalColumn: "IdMesAcademico",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Grades_Estudents_IdEstudiante",
                        column: x => x.IdEstudiante,
                        principalTable: "Estudents",
                        principalColumn: "IdEstudiante",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Grades_Subjects_IdMateria",
                        column: x => x.IdMateria,
                        principalTable: "Subjects",
                        principalColumn: "IdMateria",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Grades_IdEstudiante_IdMateria_IdMesAcademico",
                table: "Grades",
                columns: new[] { "IdEstudiante", "IdMateria", "IdMesAcademico" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Grades_IdMateria",
                table: "Grades",
                column: "IdMateria");

            migrationBuilder.CreateIndex(
                name: "IX_Grades_IdMesAcademico",
                table: "Grades",
                column: "IdMesAcademico");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Grades");
        }
    }
}
