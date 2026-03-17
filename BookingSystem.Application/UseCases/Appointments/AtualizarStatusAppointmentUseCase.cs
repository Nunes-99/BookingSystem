using BookingSystem.Application.InputModels.Appointments;
using BookingSystem.Application.Interfaces.UseCases.Appointments;
using BookingSystem.Application.ViewModels.Appointments;
using BookingSystem.Core.Exceptions;
using BookingSystem.Core.Interfaces.Database;
using BookingSystem.Core.Interfaces.Database.Repositories.Appointments;

namespace BookingSystem.Application.UseCases.Appointments;
public class AtualizarStatusAppointmentUseCase : IAtualizarStatusAppointmentUseCase
{
    private readonly IAppointmentRepository _repo;
    private readonly IUnitOfWork _unitOfWork;
    public AtualizarStatusAppointmentUseCase(IAppointmentRepository repo, IUnitOfWork unitOfWork) { _repo = repo; _unitOfWork = unitOfWork; }
    public async Task<AppointmentViewModel> Execute(int id, UpdateStatusInputModel inputModel)
    {
        inputModel.Validar();
        var appt = await _repo.GetById(id) ?? throw new NotFoundException("Agendamento não encontrado.");
        appt.UpdateStatus(inputModel.Status, inputModel.CancelReason);
        _repo.Update(appt);
        await _unitOfWork.SaveChangesAsync();
        return new AppointmentViewModel { Id=appt.Id, ClientId=appt.ClientId, ProfessionalId=appt.ProfessionalId,
            ServiceId=appt.ServiceId, StartDateTime=appt.StartDateTime, EndDateTime=appt.EndDateTime,
            Status=appt.Status.ToString(), Notes=appt.Notes, CancelReason=appt.CancelReason };
    }
}
