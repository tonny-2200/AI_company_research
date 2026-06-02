from io import BytesIO

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer

from app.models import SalesBriefing


def _bullet_list(items: list[str], style) -> list:
    elements = []
    for item in items:
        elements.append(Paragraph(f"• {item}", style))
    return elements


def _escape(text: str) -> str:
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def generate_briefing_pdf(briefing: SalesBriefing) -> bytes:
    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=0.75 * inch,
        leftMargin=0.75 * inch,
        topMargin=0.75 * inch,
        bottomMargin=0.75 * inch,
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "Title",
        parent=styles["Heading1"],
        fontSize=22,
        spaceAfter=6,
        textColor=colors.HexColor("#1e3a5f"),
        alignment=TA_CENTER,
    )
    subtitle_style = ParagraphStyle(
        "Subtitle",
        parent=styles["Normal"],
        fontSize=11,
        textColor=colors.HexColor("#64748b"),
        alignment=TA_CENTER,
        spaceAfter=20,
    )
    h2_style = ParagraphStyle(
        "H2",
        parent=styles["Heading2"],
        fontSize=14,
        spaceBefore=16,
        spaceAfter=8,
        textColor=colors.HexColor("#1e3a5f"),
    )
    h3_style = ParagraphStyle(
        "H3",
        parent=styles["Heading3"],
        fontSize=11,
        spaceBefore=10,
        spaceAfter=4,
        textColor=colors.HexColor("#334155"),
    )
    body_style = ParagraphStyle(
        "Body",
        parent=styles["Normal"],
        fontSize=10,
        leading=14,
        spaceAfter=4,
    )
    link_style = ParagraphStyle(
        "Link",
        parent=body_style,
        textColor=colors.HexColor("#2563eb"),
        fontSize=9,
    )

    story = []
    story.append(Paragraph("Sales Meeting Briefing", title_style))
    story.append(Paragraph(_escape(briefing.company_name), subtitle_style))
    story.append(Spacer(1, 0.1 * inch))

    story.append(Paragraph("Executive Summary", h2_style))
    story.append(Paragraph(_escape(briefing.meeting_brief).replace("\n", "<br/>"), body_style))

    # Sources visited
    story.append(Paragraph("Sources Visited", h2_style))
    for src in briefing.sources_visited:
        label = _escape(src.title)
        if src.status == "success":
            story.append(Paragraph(f"• <b>{label}</b><br/>{_escape(src.url)}", link_style))
        else:
            story.append(Paragraph(f"• {label} (failed)<br/>{_escape(src.url)}", body_style))

    ov = briefing.company_overview
    story.append(Paragraph("Company Overview", h2_style))
    story.append(Paragraph(_escape(ov.summary), body_style))
    story.append(Paragraph(f"<b>Industry:</b> {_escape(ov.industry)}", body_style))
    story.append(Paragraph(f"<b>Business Model:</b> {_escape(ov.business_model)}", body_style))
    story.append(Paragraph("Products & Services", h3_style))
    story.extend(_bullet_list(ov.products_and_services, body_style))
    story.append(Paragraph("Target Customers", h3_style))
    story.extend(_bullet_list(ov.target_customers, body_style))

    sig = briefing.key_business_signals
    story.append(Paragraph("Key Business Signals", h2_style))
    for label, items in [
        ("Growth Indicators", sig.growth_indicators),
        ("Hiring Indicators", sig.hiring_indicators),
        ("Expansion Signals", sig.expansion_signals),
        ("Technology Adoption", sig.technology_adoption_signals),
        ("Strategic Initiatives", sig.strategic_initiatives),
    ]:
        story.append(Paragraph(label, h3_style))
        story.extend(_bullet_list(items, body_style))

    opp = briefing.opportunity_assessment
    story.append(Paragraph("Opportunity Assessment", h2_style))
    story.append(Paragraph("Value Areas", h3_style))
    story.extend(_bullet_list(opp.value_areas, body_style))
    story.append(Paragraph("Suggested Talking Points", h3_style))
    story.extend(_bullet_list(opp.suggested_talking_points, body_style))
    story.append(Paragraph("Potential Challenges", h3_style))
    story.extend(_bullet_list(opp.potential_challenges, body_style))
    story.append(Paragraph("Risks", h3_style))
    story.extend(_bullet_list(opp.risks, body_style))

    story.append(Paragraph("Discovery Questions", h2_style))
    for i, q in enumerate(briefing.discovery_questions, 1):
        story.append(Paragraph(f"{i}. {_escape(q)}", body_style))

    doc.build(story)
    return buffer.getvalue()
