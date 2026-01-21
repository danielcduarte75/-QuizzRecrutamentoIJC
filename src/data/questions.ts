export type Question = {
    id: number;
    category: string;
    text: string;
    options: {
        label: string;
        value: string; // Mapping to archetype/score logic
    }[];
};

export const questions: Question[] = [
    {
        id: 1,
        category: "Conflict Resolution",
        text: "A team member publicly criticizes your idea during a meeting.",
        options: [
            { label: "Defend your idea immediately and point out flaws in their critique.", value: "Aggressive" },
            { label: "Listen, acknowledge the point, and suggest discussing it further offline.", value: "Diplomatic" },
            { label: "Stay silent to avoid conflict.", value: "Passive" },
            { label: "Ask the rest of the team for their opinion immediately.", value: "Collaborative" }
        ]
    },
    {
        id: 2,
        category: "Adaptability",
        text: "The project scope changes completely two days before the deadline.",
        options: [
            { label: "Stick to the original plan; it's too late to change.", value: "Rigid" },
            { label: "Panic and complain to management.", value: "Reactive" },
            { label: "Re-prioritize essential features and communicate the delay.", value: "Pragmatic" },
            { label: "Work overnight to try to fit everything in.", value: "Over-committed" }
        ]
    },
    {
        id: 3,
        category: "Communication",
        text: "You need to explain a complex technical issue to a non-technical client.",
        options: [
            { label: "Send them the code logs; transparency is key.", value: "Too Technical" },
            { label: "Use an analogy (e.g., 'It's like traffic congestion...').", value: "Adaptive" },
            { label: "Tell them not to worry about the details, just the fix.", value: "Dismissive" },
            { label: "Write a detailed 5-page report.", value: "Overwhelming" }
        ]
    },
    {
        id: 4,
        category: "Teamwork",
        text: "A colleague is struggling to finish their part of the project.",
        options: [
            { label: "Focus on your own work; it's not your responsibility.", value: "Individualist" },
            { label: "Offer to help them, even if it delays your own tasks slightly.", value: "Supportive" },
            { label: "Report it to the manager so they can handle it.", value: "Bureaucratic" },
            { label: "Do their work for them without telling anyone.", value: "Martyr" }
        ]
    },
    {
        id: 5,
        category: "Autonomy",
        text: "You have a task but the instructions are vague and the manager is unavailable.",
        options: [
            { label: "Wait until the manager returns.", value: "Dependent" },
            { label: "Make a decision based on best judgment and proceed.", value: "Proactive" },
            { label: "Ask every colleague what they think you should do.", value: "Indecisive" },
            { label: "Skip the task and do something else.", value: "Avoidant" }
        ]
    },
    {
        id: 6,
        category: "Leadership",
        text: "The team is unmotivated and morale is low.",
        options: [
            { label: "Ignore it; feelings don't matter in business.", value: "Detached" },
            { label: "Organize a team lunch or casual catch-up to listen to concerns.", value: "People-oriented" },
            { label: "Set stricter deadlines to force focus.", value: "Authoritarian" },
            { label: "Complain about management with them to bond.", value: "Undermining" }
        ]
    },
    {
        id: 7,
        category: "Problem Solving",
        text: "You discover a critical bug in production on Friday evening.",
        options: [
            { label: "Go home; it can wait until Monday.", value: "Checkout" },
            { label: "Fix it immediately, then investigate root cause later.", value: "Action-oriented" },
            { label: "Panic and email the CEO.", value: "Alarmist" },
            { label: "Document it and leave a note for the on-call person.", value: "Process-driven" }
        ]
    },
    {
        id: 8,
        category: "Innovation",
        text: "You see an inefficient process that everyone is used to.",
        options: [
            { label: "Keep doing it; 'if it ain't broke, don't fix it.'", value: "Conservative" },
            { label: "Create a prototype of a better way and pitch it.", value: "Innovator" },
            { label: "Complain about how slow it is.", value: "Passively Negative" },
            { label: "Change it silently and hope nobody notices.", value: "Risky" }
        ]
    },
    {
        id: 9,
        category: "Feedback",
        text: "You receive feedback that your work was not up to standard.",
        options: [
            { label: "Argue that the instructions were unclear.", value: "Defensive" },
            { label: "Ask for specific examples and how to improve.", value: "Growth Mindset" },
            { label: "Feel hurt and withdraw.", value: "Sensitive" },
            { label: "Ignore it and keep working the same way.", value: "Resistant" }
        ]
    },
    {
        id: 10,
        category: "Time Management",
        text: "You have too many tasks and cannot finish them all.",
        options: [
            { label: "Try to do everything and burn out.", value: "Poor boundaries" },
            { label: "Identify the highest impact tasks and delegate or delay the rest.", value: "Strategic" },
            { label: "Hide the delays until the last minute.", value: "Dishonest" },
            { label: "Pick the easiest tasks to feel productive.", value: "Inefficient" }
        ]
    }
];
