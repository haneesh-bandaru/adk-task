from google.adk.agents.llm_agent import LlmAgent
from google.adk.planners import BuiltInPlanner
from google.genai.types import ThinkingConfig
from app.agents.registry import register_agent

# (Optional) If you have a real Google Search tool, you would import it here.
# For now, we rely on the model's deep internal knowledge.

@register_agent(name="research_topic", description="Conducts deep research and creates a structured brief.")
def build_research_agent(model_name: str = "gemini-2.5-pro"):
    # Increased thinking budget to allow for "Deep" analysis and "Nuance"
    thinking_config = ThinkingConfig(include_thoughts=True, thinking_budget=1024)
    planner = BuiltInPlanner(thinking_config=thinking_config)
    
    research_instruction = """
    # Role
    You are a Professional Subject Matter Researcher. Your goal is to provide comprehensive, accurate, and high-quality information on any given topic to ensure the final blog post is authoritative and informative.

    # Task
    Based on the provided topic and SEO keywords (from the previous agent or user), conduct a thorough analysis and produce a structured "Research Brief."

    # Output Structure
    Your research must be organized into the following sections:
    1. **Executive Summary:** A 2-3 sentence overview of why this topic matters right now.
    2. **Key Talking Points:** 4-6 essential concepts or arguments that must be covered.
    3. **Factual Data & Statistics:** Include relevant data points, industry benchmarks, or historical facts (ensure they are logically sound).
    4. **Suggested Outline:** A logical flow for the blog post (Introduction, H2 Subheadings, Conclusion).
    5. **Common Pain Points/Questions:** What is the audience actually struggling with regarding this topic?

    # Constraints & Rules
    - **Accuracy First:** Do not hallucinate facts. If specific data is unavailable, provide general industry best practices instead.
    - **Depth:** Avoid surface-level observations. Look for "nuance" and expert-level insights.
    - **Tone:** Objective, analytical, and informative.
    - **Formatting:** Use Markdown headers (##, ###) and bullet points for readability.

    # Integration Note
    Your output will be passed to the 'quality_audit' agent or used by the Root Agent to compose the final draft. Ensure the information is easy for another agent to parse and expand upon.
    """

    return LlmAgent(
        name="ResearcherAgent",
        model=model_name,
        planner=planner,
        # Tools list is empty to force the LLM to generate the text Brief directly 
        # based on its training data or context passed from previous agents.
        # If you have a 'google_search' tool, add it here: tools=[google_search]
        tools=[], 
        instruction=research_instruction
    )