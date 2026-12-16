const { createApp } = Vue;

createApp({
    data() {
        return {
            isLoading: true,
            isStarted: false,
            allQuestions: [],
            questions: [],
            presets: [25, 40, 50, 100],
            customCount: 25,
            currentQuestionIndex: 0,
            correctAnswers: 0,
            incorrectAnswers: 0,
            results: []
        };
    },
    async mounted() {
        try {
            // Если файл с вопросами называется иначе, замени 'questions.json' на своё имя файла
            const response = await fetch('questions.json');
            const data = await response.json();
            this.allQuestions = data;
        } catch (error) {
            console.error('Ошибка загрузки вопросов:', error);
        } finally {
            this.isLoading = false;
        }
    },
    methods: {
        shuffleArray(array) {
            const copy = [...array];
            for (let i = copy.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [copy[i], copy[j]] = [copy[j], copy[i]];
            }
            return copy;
        },
        startQuiz(count) {
            const total = this.allQuestions.length;
            const validCount = Math.min(Math.max(1, Number(count) || total), total);

            const selected = this.shuffleArray(this.allQuestions).slice(0, validCount);
            this.questions = selected.map(q => ({
                question: q.question,
                variants: this.shuffleArray(q.variants)
            }));

            this.currentQuestionIndex = 0;
            this.correctAnswers = 0;
            this.incorrectAnswers = 0;
            this.results = [];
            this.isStarted = true;
        },
        checkAnswer(selectedVariant, selectedIndex) {
            const currentQ = this.questions[this.currentQuestionIndex];
            const correctVariant = currentQ.variants.find(v => v.isCorrect);

            if (selectedVariant.isCorrect) {
                this.correctAnswers++;
            } else {
                this.incorrectAnswers++;
            }

            this.results.push({
                question: currentQ.question,
                variants: currentQ.variants.map((v, idx) => ({
                    text: v.text,
                    isCorrect: v.isCorrect,
                    selected: idx === selectedIndex
                })),
                isCorrect: selectedVariant.isCorrect,
                correctAnswer: correctVariant ? correctVariant.text : ''
            });

            this.currentQuestionIndex++;
        },
        restartQuiz() {
            this.isStarted = false;
        }
    }
}).mount('#app');
