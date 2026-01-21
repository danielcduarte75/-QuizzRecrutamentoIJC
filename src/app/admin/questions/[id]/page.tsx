"use client";

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { Save, ArrowLeft, Trash2, Plus } from 'lucide-react';
import Link from 'next/link';
import styles from '../new/page.module.css';

const CATEGORIES = [
    'Leadership',
    'Communication',
    'Teamwork',
    'Problem Solving',
    'Adaptability',
    'Innovation',
    'Time Management',
    'Conflict Resolution',
];

type QuestionOption = {
    label: string;
    value?: string;
};

type Props = {
    params: Promise<{ id: string }>;
};

export default function EditQuestionPage({ params }: Props) {
    const { id } = use(params);
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [category, setCategory] = useState('');
    const [text, setText] = useState('');
    const [options, setOptions] = useState<QuestionOption[]>([]);

    useEffect(() => {
        fetchQuestion();
    }, [id]);

    const fetchQuestion = async () => {
        const res = await fetch(`/api/admin/questions/${id}`);
        if (res.ok) {
            const data = await res.json();
            setCategory(data.category);
            setText(data.text);
            // Convert old format to simplified format (just label)
            setOptions(data.options.map((o: { label: string }) => ({ label: o.label })));
        }
        setLoading(false);
    };

    const addOption = () => {
        setOptions([...options, { label: '' }]);
    };

    const removeOption = (index: number) => {
        if (options.length > 2) {
            setOptions(options.filter((_, i) => i !== index));
        }
    };

    const updateOption = (index: number, value: string) => {
        const newOptions = [...options];
        newOptions[index].label = value;
        setOptions(newOptions);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        const validOptions = options.filter(o => o.label.trim());
        if (validOptions.length < 2) {
            alert('Please provide at least 2 options');
            setSaving(false);
            return;
        }

        const res = await fetch(`/api/admin/questions/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                category,
                text,
                options: validOptions.map((o, idx) => ({
                    label: o.label,
                    value: `option_${idx + 1}`,
                })),
            }),
        });

        if (res.ok) {
            router.push('/admin/questions');
        } else {
            alert('Failed to update question');
            setSaving(false);
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div className={styles.container}>
            <Link href="/admin/questions" className={styles.backLink}>
                <ArrowLeft size={16} /> Back to Questions
            </Link>

            <h1 className={styles.title}>Edit Question</h1>
            <p className={styles.subtitle}>
                Update the question details. The AI will analyze responses automatically.
            </p>

            <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.field}>
                    <label>Category</label>
                    <select value={category} onChange={e => setCategory(e.target.value)}>
                        {CATEGORIES.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>
                </div>

                <div className={styles.field}>
                    <label>Question / Scenario</label>
                    <textarea
                        value={text}
                        onChange={e => setText(e.target.value)}
                        placeholder="Describe a workplace scenario and ask what the candidate would do..."
                        rows={4}
                        required
                    />
                </div>

                <div className={styles.optionsSection}>
                    <div className={styles.optionsHeader}>
                        <h3 className={styles.optionsTitle}>Answer Options</h3>
                        <button type="button" onClick={addOption} className={styles.addOptionBtn}>
                            <Plus size={16} /> Add Option
                        </button>
                    </div>

                    <p className={styles.optionsHint}>
                        Provide different ways a candidate might respond. The AI will interpret their choice.
                    </p>

                    {options.map((option, idx) => (
                        <div key={idx} className={styles.optionCard}>
                            <div className={styles.optionHeader}>
                                <span>Option {String.fromCharCode(65 + idx)}</span>
                                {options.length > 2 && (
                                    <button type="button" onClick={() => removeOption(idx)} className={styles.removeBtn}>
                                        <Trash2 size={14} />
                                    </button>
                                )}
                            </div>
                            <input
                                type="text"
                                placeholder={`Enter option ${String.fromCharCode(65 + idx)}...`}
                                value={option.label}
                                onChange={e => updateOption(idx, e.target.value)}
                                className={styles.optionInput}
                                required
                            />
                        </div>
                    ))}
                </div>

                <button type="submit" className={styles.submitBtn} disabled={saving}>
                    <Save size={18} />
                    {saving ? 'Saving...' : 'Save Changes'}
                </button>
            </form>
        </div>
    );
}
