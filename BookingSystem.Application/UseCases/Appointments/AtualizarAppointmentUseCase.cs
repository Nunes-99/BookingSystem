using BookingSystem.Application.InputModels.Appointments;
using BookingSystem.Application.Interfaces.UseCases.Appointments;
using BookingSystem.Application.ViewModels.Appointments;
using BookingSystem.Core.Enums;
using BookingSystem.Core.Exceptions;
using BookingSystem.Core.Interfaces.Database;
using BookingSystem.Core.Interfaces.Database.Repositories.Appointments;
using BookingSystem.Core.Interfaces.Database.Repositories.Services;

namespace BookingSystem.Application.UseCases.Appointments;
public class AtualizarAppointmentUseCase : IAtualizarAppointmentUseCase
{
    private readonly IAppointmentRepository _repo;
    private readonly IServiceRepository _serviceRepo;
    private readonly IUnitOfWork _unitOfWork;
    public AtualizarAppointmentUseCase(IAppointmentRepository repo, IServiceRepository serviceRepo, IUnitOfWork unitOfWork)
    { _repo = repo; _serviceRepo = serviceRepo; _unitOfWork = unitOfWork; }

    public async Task<AppointmentViewModel> Execute(int id, AppointmentUpdateInputModel inputModel)
    {
        inputModel.Validar();
        var appt = await _repo.GetById(id) ?? throw new NotFoundException("Agendamento não encontrado.");
        var service = await _serviceRepo.GetById(appt.ServiceId) ?? throw new NotFoundException("Serviço não encontrado.");

        var professionalId = inputModel.ProfessionalId ?? appt.ProfessionalId;
        var newEnd = inputModel.StartDateTime.AddMinutes(service.DurationMinutes);
        var date = DateOnly.FromDateTime(inputModel.StartDateTime);
        var existing = await _repo.GetByDateAndProfessional(professionalId, date,
            [AppointmentStatus.Cancelled, AppointmentStatus.Completed]);

        var hasOverlap = existing.Any(a => a.Id != id &&
            a.StartDateTime < newEnd && a.EndDateTime > inputModel.StartDateTime);
        if (hasOverlap)
            throw new DomainException("Já existe um agendamento neste horário para este profissional.");

        appt.Reschedule(inputModel.StartDateTime, service.DurationMinutes, inputModel.ProfessionalId, inputModel.Notes);
        _repo.Update(appt);
        await _unitOfWork.SaveChangesAsync();
        return new AppointmentViewModel { Id=appt.Id, ClientId=appt.ClientId, ProfessionalId=appt.ProfessionalId,
            ServiceId=appt.ServiceId, ServiceName=service.Name, DurationMinutes=service.DurationMinutes, Price=service.Price,
            StartDateTime=appt.StartDateTime, EndDateTime=appt.EndDateTime, Status=appt.Status.ToString(), Notes=appt.Notes };
    }
}
