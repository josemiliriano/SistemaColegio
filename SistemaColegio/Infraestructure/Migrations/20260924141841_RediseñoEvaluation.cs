using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Infraestructure.Migrations
{
    /// <inheritdoc />
    public partial class RediseñoEvaluation : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Evaluations_SubPeriods_IdSubPeriodo",
                table: "Evaluations");

            migrationBuilder.RenameColumn(
                name: "IdSubPeriodo",
                table: "Evaluations",
                newName: "IdMes");

            migrationBuilder.RenameIndex(
                name: "IX_Evaluations_IdSubPeriodo",
                table: "Evaluations",
                newName: "IX_Evaluations_IdMes");

            migrationBuilder.AddForeignKey(
                name: "FK_Evaluations_Months_IdMes",
                table: "Evaluations",
                column: "IdMes",
                principalTable: "Months",
                principalColumn: "IdMes",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Evaluations_Months_IdMes",
                table: "Evaluations");

            migrationBuilder.RenameColumn(
                name: "IdMes",
                table: "Evaluations",
                newName: "IdSubPeriodo");

            migrationBuilder.RenameIndex(
                name: "IX_Evaluations_IdMes",
                table: "Evaluations",
                newName: "IX_Evaluations_IdSubPeriodo");

            migrationBuilder.AddForeignKey(
                name: "FK_Evaluations_SubPeriods_IdSubPeriodo",
                table: "Evaluations",
                column: "IdSubPeriodo",
                principalTable: "SubPeriods",
                principalColumn: "IdSubPeriodo",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
