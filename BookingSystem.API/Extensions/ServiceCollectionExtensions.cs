using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using BookingSystem.Application.Interfaces.Services;
using BookingSystem.Application.Interfaces.UseCases.Appointments;
using BookingSystem.Application.Interfaces.UseCases.Auth;
using BookingSystem.Application.Interfaces.UseCases.Clients;
using BookingSystem.Application.Interfaces.UseCases.Dashboard;
using BookingSystem.Application.Interfaces.UseCases.Professionals;
using BookingSystem.Application.Interfaces.UseCases.Services;
using BookingSystem.Application.Services.Appointments;
using BookingSystem.Application.Services.Auth;
using BookingSystem.Application.UseCases.Appointments;
using BookingSystem.Application.UseCases.Auth;
using BookingSystem.Application.UseCases.Clients;
using BookingSystem.Application.UseCases.Dashboard;
using BookingSystem.Application.UseCases.Professionals;
using BookingSystem.Application.UseCases.Services;
using BookingSystem.Core.Interfaces.Database;
using BookingSystem.Core.Interfaces.Database.Operations.Appointments;
using BookingSystem.Core.Interfaces.Database.Operations.Clients;
using BookingSystem.Core.Interfaces.Database.Operations.Dashboard;
using BookingSystem.Core.Interfaces.Database.Operations.Professionals;
using BookingSystem.Core.Interfaces.Database.Operations.Services;
using BookingSystem.Core.Interfaces.Database.Repositories.Appointments;
using BookingSystem.Core.Interfaces.Database.Repositories.Clients;
using BookingSystem.Core.Interfaces.Database.Repositories.Professionals;
using BookingSystem.Core.Interfaces.Database.Repositories.Services;
using BookingSystem.Core.Interfaces.Database.Repositories.Users;
using BookingSystem.Infrastructure.Database.Context;
using BookingSystem.Infrastructure.Database.Operations.Appointments;
using BookingSystem.Infrastructure.Database.Operations.Clients;
using BookingSystem.Infrastructure.Database.Operations.Dashboard;
using BookingSystem.Infrastructure.Database.Operations.Professionals;
using BookingSystem.Infrastructure.Database.Operations.Services;
using BookingSystem.Infrastructure.Database.Repositories.Appointments;
using BookingSystem.Infrastructure.Database.Repositories.Clients;
using BookingSystem.Infrastructure.Database.Repositories.Professionals;
using BookingSystem.Infrastructure.Database.Repositories.Services;
using BookingSystem.Infrastructure.Database.Repositories.Users;
using BookingSystem.Infrastructure.Database.UnitOfWork;

namespace BookingSystem.API.Extensions;
public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddProjectServices(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddDbContext<AppDbContext>(o => o.UseSqlite(configuration.GetConnectionString("DefaultConnection")));
        services.AddScoped<DbSession>();
        services.AddScoped<IUnitOfWork, UnitOfWork>();

        services.AddScoped<IClientRepository, ClientRepository>();
        services.AddScoped<IProfessionalRepository, ProfessionalRepository>();
        services.AddScoped<IServiceRepository, ServiceRepository>();
        services.AddScoped<IAppointmentRepository, AppointmentRepository>();
        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IRefreshTokenRepository, RefreshTokenRepository>();

        services.AddScoped<IClientOperation, ClientOperation>();
        services.AddScoped<IProfessionalOperation, ProfessionalOperation>();
        services.AddScoped<IServiceOperation, ServiceOperation>();
        services.AddScoped<IAppointmentOperation, AppointmentOperation>();
        services.AddScoped<IDashboardOperation, DashboardOperation>();

        services.AddScoped<ISlotCalculatorService, SlotCalculatorService>();
        services.AddScoped<ITokenService, TokenService>();

        services.AddScoped<ICadastrarAppointmentUseCase, CadastrarAppointmentUseCase>();
        services.AddScoped<IConsultarListaAppointmentsUseCase, ConsultarListaAppointmentsUseCase>();
        services.AddScoped<IConsultarTodayAppointmentsUseCase, ConsultarTodayAppointmentsUseCase>();
        services.AddScoped<IAtualizarStatusAppointmentUseCase, AtualizarStatusAppointmentUseCase>();
        services.AddScoped<IAtualizarAppointmentUseCase, AtualizarAppointmentUseCase>();
        services.AddScoped<IExcluirAppointmentUseCase, ExcluirAppointmentUseCase>();
        services.AddScoped<IExportarAppointmentsCsvUseCase, ExportarAppointmentsCsvUseCase>();
        services.AddScoped<IConsultarAppointmentsByClientUseCase, ConsultarAppointmentsByClientUseCase>();

        services.AddScoped<ICadastrarClientUseCase, CadastrarClientUseCase>();
        services.AddScoped<IAtualizarClientUseCase, AtualizarClientUseCase>();
        services.AddScoped<IConsultarListaClientsUseCase, ConsultarListaClientsUseCase>();
        services.AddScoped<IConsultarClientUseCase, ConsultarClientUseCase>();
        services.AddScoped<IExcluirClientUseCase, ExcluirClientUseCase>();

        services.AddScoped<IConsultarListaProfessionalsUseCase, ConsultarListaProfessionalsUseCase>();
        services.AddScoped<IConsultarAvailableSlotsUseCase, ConsultarAvailableSlotsUseCase>();
        services.AddScoped<ICadastrarProfessionalUseCase, CadastrarProfessionalUseCase>();
        services.AddScoped<IAtualizarProfessionalUseCase, AtualizarProfessionalUseCase>();
        services.AddScoped<IExcluirProfessionalUseCase, ExcluirProfessionalUseCase>();
        services.AddScoped<IConsultarProfessionalUseCase, ConsultarProfessionalUseCase>();
        services.AddScoped<IAtualizarScheduleUseCase, AtualizarScheduleUseCase>();

        services.AddScoped<IConsultarListaServicesUseCase, ConsultarListaServicesUseCase>();
        services.AddScoped<ICadastrarServiceUseCase, CadastrarServiceUseCase>();
        services.AddScoped<IAtualizarServiceUseCase, AtualizarServiceUseCase>();
        services.AddScoped<IExcluirServiceUseCase, ExcluirServiceUseCase>();
        services.AddScoped<IConsultarServiceUseCase, ConsultarServiceUseCase>();

        services.AddScoped<IConsultarDashboardUseCase, ConsultarDashboardUseCase>();

        services.AddScoped<ILoginUseCase, LoginUseCase>();
        services.AddScoped<IRegisterUseCase, RegisterUseCase>();
        services.AddScoped<IRefreshTokenUseCase, RefreshTokenUseCase>();
        services.AddScoped<ILogoutUseCase, LogoutUseCase>();
        services.AddScoped<IGetMeUseCase, GetMeUseCase>();

        return services;
    }

    public static IServiceCollection AddJwtAuthentication(this IServiceCollection services,
        IConfiguration configuration)
    {
        var jwtSecret = configuration["Jwt:Secret"]!;
        var key = Encoding.UTF8.GetBytes(jwtSecret);

        services.AddAuthentication(options =>
        {
            options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
            options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
        })
        .AddJwtBearer(options =>
        {
            options.RequireHttpsMetadata = false;
            options.SaveToken = true;
            options.TokenValidationParameters = new TokenValidationParameters
            {
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new SymmetricSecurityKey(key),
                ValidateIssuer = true,
                ValidIssuer = configuration["Jwt:Issuer"],
                ValidateAudience = true,
                ValidAudience = configuration["Jwt:Audience"],
                ValidateLifetime = true,
                ClockSkew = TimeSpan.Zero
            };
        });

        services.AddAuthorization();

        return services;
    }
}
