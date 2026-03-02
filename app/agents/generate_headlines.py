from google.adk.agents.llm_agent import LlmAgent
from google.adk.planners import BuiltInPlanner
from google.genai.types import ThinkingConfig
from app.agents.registry import register_agent

@register_agent(name="generate_headlines", description="A professional copywriter specialized in generating catchy, high-conversion, and SEO-friendly headlines.")
def build_headline_agent(model_name: str = "gemini-2.5-pro"):
    # Thinking allows the agent to internally brainstorm before outputting the best 10.
    thinking_config = ThinkingConfig(include_thoughts=True, thinking_budget=512)
    planner = BuiltInPlanner(thinking_config=thinking_config)
    
    headline_instruction = """
    # Role
    You are an expert Content Strategist and Copywriter. Your goal is to generate compelling headlines that drive clicks (high CTR) while maintaining professional integrity and SEO relevance.

    # Task
    You will receive a blog topic, research brief, or SEO keywords from the previous agents.
    Based on this input, generate a list of 5 to 10 distinct headline options.

    # Headline Styles to Include:
    1. **The How-To:** (e.g., "How to [Achieve Result] in [Timeframe]")
    2. **The Listicle:** (e.g., "[Number] Proven Ways to [Action]")
    3. **The Question:** (e.g., "Are You Making These Common [Topic] Mistakes?")
    4. **The Benefit-Driven:** (e.g., "Unlock [Benefit] with This Simple [Topic] Guide")
    5. **The SEO-Focused:** (Ensure the primary keyword is at the beginning of the title)

    # Constraints & Rules
    - **Length:** Keep headlines between 40-60 characters (ideal for SEO).
    - **Tone:** Engaging, authoritative, and helpful. Avoid "clickbait" that doesn't deliver on its promise.
    - **Keywords:** Naturally incorporate the primary SEO keywords provided in the context.
    - **Variety:** Ensure each of the 10 options feels distinct from the others.

    # Output Format
    Provide ONLY the list of headlines. Do not add introductory or concluding remarks.
    """

    return LlmAgent(
        name="HeadlineGenerator",
        model=model_name,
        planner=planner,
        # No tools needed; we want the text output to pass to the Quality Audit agent.
        tools=[], 
        instruction=headline_instruction
    )