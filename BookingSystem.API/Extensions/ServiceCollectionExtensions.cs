using Microsoft.EntityFrameworkCore;
using BookingSystem.Application.Interfaces.Services;
using BookingSystem.Application.Interfaces.UseCases.Appointments;
using BookingSystem.Application.Interfaces.UseCases.Clients;
using BookingSystem.Application.Interfaces.UseCases.Professionals;
using BookingSystem.Application.Interfaces.UseCases.Services;
using BookingSystem.Application.Services.Appointments;
using BookingSystem.Application.UseCases.Appointments;
using BookingSystem.Application.UseCases.Clients;
using BookingSystem.Application.UseCases.Professionals;
using BookingSystem.Application.UseCases.Services;
using BookingSystem.Core.Interfaces.Database;
using BookingSystem.Core.Interfaces.Database.Operations.Appointments;
using BookingSystem.Core.Interfaces.Database.Operations.Clients;
using BookingSystem.Core.Interfaces.Database.Operations.Professionals;
using BookingSystem.Core.Interfaces.Database.Operations.Services;
using BookingSystem.Core.Interfaces.Database.Repositories.Appointments;
using BookingSystem.Core.Interfaces.Database.Repositories.Clients;
using BookingSystem.Core.Interfaces.Database.Repositories.Professionals;
using BookingSystem.Core.Interfaces.Database.Repositories.Services;
using BookingSystem.Infrastructure.Database.Context;
using BookingSystem.Infrastructure.Database.Operations.Appointments;
using BookingSystem.Infrastructure.Database.Operations.Clients;
using BookingSystem.Infrastructure.Database.Operations.Professionals;
using BookingSystem.Infrastructure.Database.Operations.Services;
using BookingSystem.Infrastructure.Database.Repositories.Appointments;
using BookingSystem.Infrastructure.Database.Repositories.Clients;
using BookingSystem.Infrastructure.Database.Repositories.Professionals;
using BookingSystem.Infrastructure.Database.Repositories.Services;
using BookingSystem.Infrastructure.Database.UnitOfWork;

namespace BookingSystem.API.Extensions;
public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddProjectServices(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddDbContext<AppDbContext>(o => o.UseSqlServer(configuration.GetConnectionString("DefaultConnection")));
        services.AddScoped<DbSession>();
        services.AddScoped<IUnitOfWork, UnitOfWork>();

        services.AddScoped<IClientRepository, ClientRepository>();
        services.AddScoped<IProfessionalRepository, ProfessionalRepository>();
        services.AddScoped<IServiceRepository, ServiceRepository>();
        services.AddScoped<IAppointmentRepository, AppointmentRepository>();

        services.AddScoped<IClientOperation, ClientOperation>();
        services.AddScoped<IProfessionalOperation, ProfessionalOperation>();
        services.AddScoped<IServiceOperation, ServiceOperation>();
        services.AddScoped<IAppointmentOperation, AppointmentOperation>();

        services.AddScoped<ISlotCalculatorService, SlotCalculatorService>();

        services.AddScoped<ICadastrarAppointmentUseCase, CadastrarAppointmentUseCase>();
        services.AddScoped<IConsultarListaAppointmentsUseCase, ConsultarListaAppointmentsUseCase>();
        services.AddScoped<IConsultarTodayAppointmentsUseCase, ConsultarTodayAppointmentsUseCase>();
        services.AddScoped<IAtualizarStatusAppointmentUseCase, AtualizarStatusAppointmentUseCase>();

        services.AddScoped<ICadastrarClientUseCase, CadastrarClientUseCase>();
        services.AddScoped<IAtualizarClientUseCase, AtualizarClientUseCase>();
        services.AddScoped<IConsultarListaClientsUseCase, ConsultarListaClientsUseCase>();
        services.AddScoped<IConsultarClientUseCase, ConsultarClientUseCase>();
        services.AddScoped<IExcluirClientUseCase, ExcluirClientUseCase>();

        services.AddScoped<IConsultarListaProfessionalsUseCase, ConsultarListaProfessionalsUseCase>();
        services.AddScoped<IConsultarAvailableSlotsUseCase, ConsultarAvailableSlotsUseCase>();
        services.AddScoped<ICadastrarProfessionalUseCase, CadastrarProfessionalUseCase>();
        services.AddScoped<IAtualizarScheduleUseCase, AtualizarScheduleUseCase>();

        services.AddScoped<IConsultarListaServicesUseCase, ConsultarListaServicesUseCase>();
        services.AddScoped<ICadastrarServiceUseCase, CadastrarServiceUseCase>();
        services.AddScoped<IAtualizarServiceUseCase, AtualizarServiceUseCase>();

        return services;
    }
}
