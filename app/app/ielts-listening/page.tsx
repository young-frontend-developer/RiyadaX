import ListeningSection from "@/components/ListeningSection";

const cambridge10Section2 = [
  {
    id: 1,
    questionText: "What time does the train leave?",
    audioUrl: "/audio/cambridge10/listening2/section2_q1.mp3",
    options: ["8:00", "8:30", "9:00", "9:30"],
    correctAnswer: "8:30",
  },
  {
    id: 2,
    questionText: "Where should passengers wait?",
    audioUrl: "/audio/cambridge10/listening2/section2_q2.mp3",
    options: ["Platform 1", "Platform 2", "Platform 3", "Platform 4"],
    correctAnswer: "Platform 2",
  },
  // Add more questions for Listening 2 here
];

export default function IELTSListeningPage() {
  return <ListeningSection questions={cambridge10Section2} />;
}
