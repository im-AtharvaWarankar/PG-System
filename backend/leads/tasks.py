from src.celery import app
from django.utils import timezone


@app.task
def lead_score_recalculation():
    """Recalculate lead scores for all active leads."""
    from leads.models import Lead
    active_statuses = [
        Lead.STATUS_NEW, Lead.STATUS_CONTACTED,
        Lead.STATUS_VISIT_SCHEDULED, Lead.STATUS_VISIT_DONE,
        Lead.STATUS_NEGOTIATION,
    ]
    leads = Lead.objects.filter(status__in=active_statuses)
    for lead in leads:
        lead.recalculate_score()
    return f"Recalculated scores for {leads.count()} leads"


@app.task
def send_followup_reminders():
    """Send follow-up reminders for leads due today."""
    from leads.models import Lead
    from utils.email import send_email
    now = timezone.now()
    start_of_day = now.replace(hour=0, minute=0, second=0)
    end_of_day = now.replace(hour=23, minute=59, second=59)

    leads = Lead.objects.filter(
        followup_at__range=(start_of_day, end_of_day),
        status__in=[Lead.STATUS_NEW, Lead.STATUS_CONTACTED, Lead.STATUS_VISIT_SCHEDULED],
    ).select_related('assigned_agent__user')

    count = 0
    for lead in leads:
        if lead.assigned_agent and lead.assigned_agent.email:
            send_email(
                receiver=lead.assigned_agent.email,
                subject=f"Follow-up Reminder: {lead.name}",
                message=f"""
                    <p>Reminder: You have a follow-up scheduled with <strong>{lead.name}</strong>
                    ({lead.phone}) today.</p>
                    <p>Status: {lead.get_status_display()}</p>
                    <p>Notes: {lead.notes or 'No notes'}</p>
                """,
            )
            count += 1
    return f"Sent {count} follow-up reminders"
