# app/agents/workflow.py
from google.adk.agents import SequentialAgent
from app.agents.generate_headlines import build_headline_agent
from app.agents.get_seo_keywords import build_seo_agent
from app.agents.quality_audit import build_quality_audit_agent
from app.agents.research_topic import build_research_agent

# Instantiate the sub-agents
seo = build_seo_agent()
research = build_research_agent()
headlines = build_headline_agent()
audit = build_quality_audit_agent()

# Define the Root Agent
# Variable name must match what we import in routes.py (root_agent)
root_agent = SequentialAgent(
    name="root_blog_writer_agent",
    description="Orchestrates the blog writing pipeline.",
    sub_agents=[seo, research, headlines, audit]
)