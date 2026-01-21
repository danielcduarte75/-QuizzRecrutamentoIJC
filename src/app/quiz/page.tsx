"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';
import { ArrowRight, Check, Loader2 } from 'lucide-react';

type Question = {
    id: string;
    category: string;
    text: string;
    options: { label: string; value: string }[];
};

export default function QuizPage() {
    const [questions, setQuestions] = useState<Question[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [direction, setDirection] = useState(0);
    const router = useRouter();

    useEffect(() => {
        fetch('/api/quiz/questions')
            .then(res => res.json())
            .then(data => {
                if (data.length === 0) {
                    // No questions configured, redirect or show message
                    alert('No questions configured. Please contact admin.');
                    router.push('/');
                    return;
                }
                setQuestions(data);
                setLoading(false);
            });
    }, [router]);

    if (loading) {
        return (
            <div className={styles.container}>
                <Loader2 className={styles.spinner} size={40} />
                <p>Loading questions...</p>
            </div>
        );
    }

    const currentQuestion = questions[currentIndex];
    const progress = ((currentIndex) / questions.length) * 100;

    const handleSelect = (optionValue: string) => {
        setAnswers(prev => ({ ...prev, [currentQuestion.id]: optionValue }));
    };

    const handleNext = () => {
        if (!answers[currentQuestion.id]) return;

        if (currentIndex < questions.length - 1) {
            setDirection(1);
            setCurrentIndex(prev => prev + 1);
        } else {
            // Save answers to local storage and redirect
            localStorage.setItem('quiz_answers', JSON.stringify(answers));
            router.push('/submission');
        }
    };

    const variants = {
        enter: (direction: number) => ({
            x: direction > 0 ? 50 : -50,
            opacity: 0
        }),
        center: {
            x: 0,
            opacity: 1
        },
        exit: (direction: number) => ({
            x: direction < 0 ? 50 : -50,
            opacity: 0
        })
    };

    return (
        <div className={styles.container}>
            <div className={styles.progressBar}>
                <div className={styles.progressFill} style={{ width: `${progress}%` }} />
            </div>

            <div className={styles.cardWrapper}>
                <div className={styles.header}>
                    <span className={styles.category}>{currentQuestion.category}</span>
                    <span className={styles.counter}>{currentIndex + 1} / {questions.length}</span>
                </div>

                <AnimatePresence mode='wait' custom={direction}>
                    <motion.div
                        key={currentIndex}
                        custom={direction}
                        variants={variants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{ duration: 0.3, ease: "easeOut" }}
                        className={styles.questionContent}
                    >
                        <h2 className={styles.questionText}>{currentQuestion.text}</h2>

                        <div className={styles.options}>
                            {currentQuestion.options.map((opt, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleSelect(opt.value)}
                                    className={`${styles.option} ${answers[currentQuestion.id] === opt.value ? styles.selected : ''}`}
                                >
                                    <span className={styles.optionLabel}>{opt.label}</span>
                                    {answers[currentQuestion.id] === opt.value && <Check size={20} className={styles.checkIcon} />}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                </AnimatePresence>

                <div className={styles.footer}>
                    <button
                        className={styles.nextButton}
                        disabled={!answers[currentQuestion.id]}
                        onClick={handleNext}
                    >
                        {currentIndex === questions.length - 1 ? 'Finish Assessment' : 'Next Question'}
                        <ArrowRight size={20} />
                    </button>
                </div>
            </div>
        </div>
    );
}
