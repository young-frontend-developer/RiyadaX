"use client";

import { useState, useEffect } from "react";

type Question = {
  id: number;
  questionText: string;
  audioUrl: string;
  options: string[];
  correctAnswer: string;
};

type ListeningSectionProps = {
  questions: Question[];
};

export default function ListeningSection({ questions }: ListeningSectionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});

  const currentQuestion = questions[currentIndex];

  const handleAnswer = (option: string) => {
    setAnswers({ ...answers, [currentQuestion.id]: option });
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const prevQuestion = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const submitTest = () => {
    console.log("User answers:", answers);
    alert("Test submitted! Check console for answers.");
    // Here you can send `answers` to your API to save in PracticeSession
  };

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <h2 className="text-xl font-bold mb-4">Listening Section</h2>

      <div className="mb-4">
        <p className="mb-2 font-semibold">
          Q{currentIndex + 1}: {currentQuestion.questionText}
        </p>

        <audio
          key={currentQuestion.audioUrl} // reloads audio on question change
          controls
          src={currentQuestion.audioUrl}
        >
          Your browser does not support the audio element.
        </audio>
      </div>

      <div className="grid gap-2 mb-4">
        {currentQuestion.options.map((opt) => (
          <button
            key={opt}
            onClick={() => handleAnswer(opt)}
            className={`border p-2 rounded ${
              answers[currentQuestion.id] === opt ? "bg-blue-500 text-white" : ""
            }`}
          >
            {opt}
          </button>
        ))}
      </div>

      <div className="flex justify-between">
        <button
          onClick={prevQuestion}
          disabled={currentIndex === 0}
          className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
        >
          Previous
        </button>

        {currentIndex === questions.length - 1 ? (
          <button
            onClick={submitTest}
            className="px-4 py-2 bg-green-500 text-white rounded"
          >
            Submit
          </button>
        ) : (
          <button
            onClick={nextQuestion}
            className="px-4 py-2 bg-blue-500 text-white rounded"
          >
            Next
          </button>
        )}
      </div>
    </div>
  );
}
