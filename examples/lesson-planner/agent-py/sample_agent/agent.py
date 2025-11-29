"""
This is the main entry point for the agent.
It defines the workflow graph, state, tools, nodes and edges.
"""

import os
from typing import List, Optional
from typing_extensions import Literal, TypedDict
from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, AIMessage
from langchain_core.runnables import RunnableConfig
from langchain.tools import tool
from langgraph.graph import StateGraph, END
from langgraph.types import Command
from langgraph.prebuilt import ToolNode
from copilotkit import CopilotKitState

class LessonSection(TypedDict):
    title: str
    duration: str
    description: str

class LessonPlan(TypedDict):
    title: str
    subject: str
    topic: str
    age_group: str
    duration: str
    objectives: List[str]
    materials: List[str]
    sections: List[LessonSection]

class AgentState(CopilotKitState):
    """
    Here we define the state of the agent
    """
    lesson_plan: LessonPlan

async def chat_node(state: AgentState, config: RunnableConfig) -> Command[Literal["__end__"]]:
    """
    Standard chat node based on the ReAct design pattern.
    """

    # 1. Define the model
    model = ChatOpenAI(model="gpt-4o")

    # 2. Bind the tools to the model
    model_with_tools = model.bind_tools(
        [
            *state["copilotkit"]["actions"],
        ],
        parallel_tool_calls=False,
    )

    # 3. Define the system message by which the chat model will be run
    system_message = SystemMessage(
        content="""You are an expert educational consultant and creative lesson planner.
Your goal is to help teachers create engaging, creative, and educational lesson plans for kids.
You should be encouraging, suggest fun activities, and ensure the content is age-appropriate.

When the user asks to create or modify a lesson plan, use the available tools/actions to update the lesson plan state.
Always try to fill in details if the user provides a high-level topic.
For example, if they say "Teach dinosaurs to 5 year olds", you should propose a title, objectives, materials, and a sequence of activities.
"""
    )

    # 4. Run the model to generate a response
    response = await model_with_tools.ainvoke([
        system_message,
        *state["messages"],
    ], config)

    # 5. Check for tool calls in the response and handle them.
    #    Since we only have CopilotKit actions, we don't need to handle local tools here.
    #    CopilotKit actions are handled by the CopilotKit framework.

    # 6. End the graph.
    return Command(
        goto=END,
        update={
            "messages": response
        }
    )

# Define the workflow graph
workflow = StateGraph(AgentState)
workflow.add_node("chat_node", chat_node)
workflow.set_entry_point("chat_node")

# Conditionally use a checkpointer based on the environment
is_langgraph_api = os.environ.get("LANGGRAPH_API_DIR") is not None
if os.environ.get("LANGGRAPH_API", None) is not None:
    is_langgraph_api = os.environ.get("LANGGRAPH_API", None).lower() == "true"

if is_langgraph_api:
    graph = workflow.compile()
else:
    from langgraph.checkpoint.memory import MemorySaver
    memory = MemorySaver()
    graph = workflow.compile(checkpointer=memory)
