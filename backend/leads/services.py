from zones.models import Zone
from agents.models import Agent


def route_lead_to_zone(lead):
    """
    Auto-assign lead to the best available agent in the matched zone.
    Routing logic: find zone by preferred_city/area, then pick least-loaded active agent.
    """
    if lead.assigned_agent:
        return lead.assigned_agent

    # Try to find zone by city & area
    zone = None
    if lead.preferred_city and lead.preferred_area:
        zone = Zone.objects.filter(
            city__iexact=lead.preferred_city, is_active=True
        ).first()
    elif lead.preferred_city:
        zone = Zone.objects.filter(city__iexact=lead.preferred_city, is_active=True).first()

    if not zone:
        return None

    lead.zone = zone
    lead.save(update_fields=['zone'])

    # Find agent in this zone with fewest active leads
    agents = Agent.objects.filter(zone=zone, is_active=True).order_by('leads__id')
    agent = None
    min_leads = None

    for a in agents:
        lead_count = a.leads.filter(
            status__in=['new', 'contacted', 'visit_scheduled', 'visit_done', 'negotiation']
        ).count()
        if min_leads is None or lead_count < min_leads:
            min_leads = lead_count
            agent = a

    if agent:
        lead.assigned_agent = agent
        lead.save(update_fields=['assigned_agent'])

    return agent
