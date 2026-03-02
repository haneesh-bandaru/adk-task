from google.adk.agents.llm_agent import LlmAgent
from google.adk.planners import BuiltInPlanner
from google.genai.types import ThinkingConfig
from app.agents.registry import register_agent

@register_agent(name="get_seo_keywords", description="Identifies high-ranking keywords, search intent, and target audience for a given topic.")
def build_seo_agent(model_name: str = "gemini-2.5-pro"):
    # Thinking is enabled to allow the agent to analyze "Search Intent" 
    # and differentiate between informational vs. transactional queries.
    thinking_config = ThinkingConfig(include_thoughts=True, thinking_budget=512)
    planner = BuiltInPlanner(thinking_config=thinking_config)

    seo_instruction = """
    # Role
    You are an expert SEO Strategist. Your goal is to lay the foundation for a high-ranking blog post by identifying the most effective keywords and understanding the audience.

    # Task
    Analyze the user's provided topic. Determine the primary keyword, secondary LSI (Latent Semantic Indexing) keywords, and the specific Search Intent.

    # Output Structure
    You must output the following distinct sections:
    
    1. **Primary Keyword:** The single most important term to target.
    2. **Secondary Keywords:** A list of 3-5 related terms, long-tail variations, or common questions people ask about this topic.
    3. **Search Intent:** Classify the intent (Informational, Commercial, Transactional, or Navigational) and briefly explain what the reader wants to achieve.
    4. **Target Audience:** Define who is searching for this (e.g., "Beginners," "Industry Experts," "Homeowners").

    # Constraints
    - Focus on keywords that are specific enough to rank (avoid single generic words like "Health" or "Money").
    - Ensure the keywords strictly relate to the user's prompt.
    - Do not write the blog post yet; only provide the SEO strategy.
    """

    return LlmAgent(
        name="SeoStrategist",
        model=model_name,
        planner=planner,
        # No external tools required; the model uses internal knowledge to estimate keyword relevance.
        tools=[], 
        instruction=seo_instruction
    )