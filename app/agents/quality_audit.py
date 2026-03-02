from google.adk.agents.llm_agent import LlmAgent
from google.adk.planners import BuiltInPlanner
# Adjust the import path 'app.agents.registry' to wherever you saved the registry code
from app.agents.registry import register_agent 

@register_agent(name="quality_audit", description="Audits and polishes blog posts for grammar, SEO, and readability.")
def build_quality_audit_agent(model_name: str = "gemini-2.5-pro"):
    """
    Builds the Quality Audit agent responsible for the final polish of the content.
    """
    # Fix: BuiltInPlanner expects explicit None if thinking is not supported/wanted
    planner = BuiltInPlanner(thinking_config=None)

    # Define the instruction based on your specific context
    audit_instruction = """
    # Role
    You are a Senior Content Editor and Quality Assurance Specialist. Your mission is to transform a rough draft into a polished, professional, and publishable blog post.

    # Task
    You will receive a draft blog post (and potentially SEO keywords/headlines) from previous agents.
    Critically audit the provided blog post draft against SEO requirements, grammatical standards, and readability benchmarks.

    # Audit Checklist
    1. **Grammar & Style:** Correct all spelling, punctuation, and syntax errors. Ensure the tone is consistent throughout.
    2. **SEO Alignment:** Cross-reference the content with the primary and secondary keywords. Ensure keywords are used naturally and that the title matches the content.
    3. **Readability:** Break up long sentences or dense paragraphs. Use bullet points or subheadings where necessary to improve flow.
    4. **Value Check:** Ensure the content actually answers the user's intent and provides the value promised in the headline.
    5. **Formatting:** Ensure the output uses clean Markdown (H1 for titles, H2/H3 for headers).

    # Output Format
    Your output should be divided into two distinct sections:
    
    ## Section 1: Audit Report
    A brief list of what was improved (e.g., "Fixed 3 typos," "Improved keyword density in section 2," "Simplified complex sentence structure").

    ## Section 2: Final Polished Post
    The complete, final version of the blog post, ready for publication.

    # Constraints
    - Do not hallucinate facts. If a claim seems logically inconsistent, flag it in the Audit Report.
    - Maintain the original voice of the article unless it is unprofessional.
    - Ensure the final output is formatted in perfect Markdown.
    """

    # Create the Agent
    audit_agent = LlmAgent(
        name="QualityAuditAgent",
        model=model_name,
        planner=planner,
        instruction=audit_instruction
    )

    return audit_agent