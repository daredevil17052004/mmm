import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AudienceGameSession } from '@/types/game.types';
import SliderGame from './SliderGame'; // Reuse existing slider component
import { GameInput } from './GameInput';
import { Check } from 'lucide-react';

interface AudienceGameProps {
    session: AudienceGameSession;
    onSubmitDemographics: (demographics: Record<string, any>, labels?: string[], userText?: string) => void;
    onSubmitSliderBatch: (values: Record<string, number>, labels?: string[], userText?: string) => void;
    isLoading: boolean;
}

const AudienceGame: React.FC<AudienceGameProps> = ({
    session,
    onSubmitDemographics,
    onSubmitSliderBatch,
    isLoading
}) => {
    // 1. All Hooks must be at the top level (Rules of Hooks)
    const [demographics, setDemographics] = useState<Record<string, any>>({});
    const [userInput, setUserInput] = useState("");

    // Initialize sliderValues. Note: useState initializer only runs on mount.
    // We need a useEffect to update it when the session/questions change.
    const [sliderValues, setSliderValues] = useState<Record<string, number>>({});

    // Sync sliderValues when session questions change (e.g. moving from demo -> sliders or next batch)
    React.useEffect(() => {
        if (session.phase === 'sliders') {
            const initialValues = session.questions.reduce((acc, q) => {
                if (q.current_value) acc[q.slug] = q.current_value.value;
                return acc;
            }, {} as Record<string, number>);
            setSliderValues(initialValues);
        }
    }, [session]);

    // Handlers
    const handleToggleOption = (slug: string, value: any, isMulti: boolean) => {
        setDemographics(prev => {
            const current = prev[slug];
            if (isMulti) {
                const list = Array.isArray(current) ? current : [];
                if (list.includes(value)) {
                    return { ...prev, [slug]: list.filter((v: any) => v !== value) };
                } else {
                    return { ...prev, [slug]: [...list, value] };
                }
            } else {
                return { ...prev, [slug]: value };
            }
        });
    };

    const handleSliderChange = (slug: string, val: number) => {
        setSliderValues(prev => ({
            ...prev,
            [slug]: val
        }));
    };

    // Phase 1: Demographics (Bubble/Chip selection)
    if (session.phase === 'demographics') {
        const isFormValid = session.questions.every(q => {
            const val = demographics[q.slug];
            if (Array.isArray(val)) return val.length > 0;
            return !!val;
        });

        return (
            <div className="w-full max-w-4xl mx-auto space-y-6">
                <div className="space-y-6 p-4">
                    {session.questions.map((q) => {
                        // Check if multi-select (e.g. Age Group)
                        // Heuristic: Check slug for "age" or explicit known slugs.
                        // Ideally backend would send `allow_multiple: true`
                        // For now we assume question looking like "Age Group" is multi.
                        const isMulti = q.slug.toLowerCase().includes('age');

                        // For Gender/others it's likely single select.

                        return (
                            <motion.div
                                key={q.slug}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="space-y-3"
                            >
                                <h3 className="text-white/90 font-medium text-base md:text-lg px-1">{q.title}</h3>
                                {q.question_text && <p className="text-white/60 text-xs md:text-sm px-1">{q.question_text}</p>}

                                <div className="flex flex-wrap gap-2">
                                    {q.options.map((opt) => {
                                        const currentVal = demographics[q.slug];
                                        const isSelected = isMulti
                                            ? Array.isArray(currentVal) && currentVal.includes(opt.value)
                                            : currentVal === opt.value;

                                        return (
                                            <button
                                                key={`${q.slug}-${opt.value}`}
                                                onClick={() => handleToggleOption(q.slug, opt.value, isMulti)}
                                                disabled={isLoading}
                                                className={`
                                                    px-2.5 py-1.5 md:px-3 md:py-2 rounded-full border transition-all duration-200 
                                                    flex items-center gap-2 text-xs md:text-sm whitespace-nowrap
                                                    ${isSelected
                                                        ? 'bg-white text-black border-white'
                                                        : 'bg-transparent text-white border-zinc-700 hover:border-zinc-500'
                                                    }
                                                    ${isLoading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                                                `}
                                            >
                                                {isSelected && <Check className="h-3 w-3 shrink-0" />}
                                                <span>{opt.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Chat-style Input for "Continue" */}
                <GameInput
                    value={userInput}
                    onChange={setUserInput}
                    placeholder={isFormValid ? "Type 'ready' or click send..." : "Select options above..."}
                    onSubmit={() => {
                        if (isFormValid && !isLoading) {
                            // Extract labels for chat display
                            const labels = session.questions.flatMap(q => {
                                const val = demographics[q.slug];
                                if (!val) return [];

                                const isMulti = Array.isArray(val);
                                const selectedOpts = q.options.filter(opt =>
                                    isMulti ? val.includes(opt.value) : val === opt.value
                                );

                                return selectedOpts.map(opt => opt.label);
                            });

                            onSubmitDemographics(demographics, labels, userInput);
                            setUserInput("");
                        }
                    }}
                    submitDisabled={!isFormValid || isLoading}
                    loading={isLoading}
                    disabled={isLoading}
                />
            </div>
        );
    }

    // Phase 2: Sliders

    // Prepare questions for SliderGame:
    // IMPORTANT: Backend relies on SLUGs to track progress, but SliderGame uses .id property.
    // We map .id -> .slug for the SliderGame to ensure it submits slugs as keys.
    const sliderQuestions = session.questions.map(q => ({
        ...q,
        id: q.slug // Override UUID with slug
    }));

    return (
        <div className="w-full max-w-4xl mx-auto">
            <SliderGame
                title="Define Your Target Audience"
                questions={sliderQuestions as any}
                values={sliderValues}
                onChange={handleSliderChange}
                onBatchSubmit={(batchValues, userText) => {
                    const labels = batchValues.map(b => b.label).filter(l => !!l);
                    onSubmitSliderBatch(sliderValues, labels, userText);
                }}
                disabled={isLoading}
                loading={isLoading}
                onComplete={() => { }}
            />
        </div>
    );
};

export default AudienceGame;
