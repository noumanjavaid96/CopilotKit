"use client";

import { useCoAgent, useCopilotAction } from "@copilotkit/react-core";
import { CopilotKitCSSProperties, CopilotSidebar } from "@copilotkit/react-ui";
import { useState } from "react";

// Define the structure of our Lesson Plan
type LessonSection = {
  title: string;
  duration: string;
  description: string;
};

type LessonPlan = {
  title: string;
  subject: string;
  topic: string;
  age_group: string;
  duration: string;
  objectives: string[];
  materials: string[];
  sections: LessonSection[];
};

type AgentState = {
  lesson_plan: LessonPlan;
};

export default function LessonPlannerPage() {
  const [themeColor, setThemeColor] = useState("#6366f1");

  // Allow the agent to change the theme color
  useCopilotAction({
    name: "setThemeColor",
    parameters: [{
      name: "themeColor",
      description: "The theme color to set. Pick colors that are kid-friendly but professional.",
      required: true,
    }],
    handler({ themeColor }) {
      setThemeColor(themeColor);
    },
  });

  return (
    <main style={{ "--copilot-kit-primary-color": themeColor } as CopilotKitCSSProperties}>
      <LessonPlannerContent themeColor={themeColor} />
      <CopilotSidebar
        clickOutsideToClose={false}
        defaultOpen={true}
        labels={{
          title: "Lesson Planner Assistant",
          initial: "👋 Hi! I'm your creative lesson planning assistant. Tell me what subject and age group you're teaching, and I'll help you create an amazing lesson plan!\n\nTry saying: \"Create a lesson about Photosynthesis for 4th graders.\""
        }}
      />
    </main>
  );
}

function LessonPlannerContent({ themeColor }: { themeColor: string }) {
  // Sync state with the agent
  const { state, setState } = useCoAgent<AgentState>({
    name: "sample_agent", // Ensure this matches the agent name in route.ts (usually defaults to sample_agent in starter)
    initialState: {
      lesson_plan: {
        title: "Untitled Lesson",
        subject: "General",
        topic: "",
        age_group: "",
        duration: "60 mins",
        objectives: [],
        materials: [],
        sections: [],
      },
    },
  });

  // Action to update the lesson plan
  useCopilotAction({
    name: "updateLessonPlan",
    parameters: [{
      name: "lessonPlan",
      description: "The complete lesson plan object to update.",
      type: "object",
      attributes: [
        { name: "title", type: "string" },
        { name: "subject", type: "string" },
        { name: "topic", type: "string" },
        { name: "age_group", type: "string" },
        { name: "duration", type: "string" },
        { name: "objectives", type: "string[]" },
        { name: "materials", type: "string[]" },
        {
          name: "sections",
          type: "object[]",
          attributes: [
            { name: "title", type: "string" },
            { name: "duration", type: "string" },
            { name: "description", type: "string" }
          ]
        }
      ],
      required: true,
    }],
    handler: ({ lessonPlan }) => {
      setState({
        ...state,
        lesson_plan: lessonPlan,
      });
    },
  });

  const { lesson_plan } = state;

  return (
    <div
      style={{ backgroundColor: themeColor }}
      className="min-h-screen w-full flex justify-center p-8 transition-colors duration-300"
    >
      <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full p-8 overflow-y-auto">
        <div className="border-b pb-6 mb-6">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">{lesson_plan.title || "Untitled Lesson"}</h1>
          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
            <span className="bg-gray-100 px-3 py-1 rounded-full">📚 {lesson_plan.subject || "Subject"}</span>
            <span className="bg-gray-100 px-3 py-1 rounded-full">🎓 {lesson_plan.age_group || "Age Group"}</span>
            <span className="bg-gray-100 px-3 py-1 rounded-full">⏱️ {lesson_plan.duration || "Duration"}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-3">🎯 Learning Objectives</h2>
            <ul className="list-disc list-inside space-y-2">
              {lesson_plan.objectives?.length > 0 ? (
                lesson_plan.objectives.map((obj, i) => (
                  <li key={i} className="text-gray-700">{obj}</li>
                ))
              ) : (
                <p className="text-gray-400 italic">No objectives set yet.</p>
              )}
            </ul>
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-3">🛠️ Materials Needed</h2>
            <ul className="list-disc list-inside space-y-2">
              {lesson_plan.materials?.length > 0 ? (
                lesson_plan.materials.map((mat, i) => (
                  <li key={i} className="text-gray-700">{mat}</li>
                ))
              ) : (
                <p className="text-gray-400 italic">No materials listed yet.</p>
              )}
            </ul>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">📝 Lesson Flow</h2>
          <div className="space-y-4">
            {lesson_plan.sections?.length > 0 ? (
              lesson_plan.sections.map((section, i) => (
                <div key={i} className="border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-lg font-semibold text-gray-800">{section.title}</h3>
                    <span className="text-sm font-medium text-gray-500 bg-gray-50 px-2 py-1 rounded">{section.duration}</span>
                  </div>
                  <p className="text-gray-600 leading-relaxed">{section.description}</p>
                </div>
              ))
            ) : (
              <div className="text-center py-10 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                <p className="text-gray-500">The lesson plan is empty. Ask the assistant to create one!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
