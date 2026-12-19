const { createApp } = Vue;

createApp({
    data() {
        return {
            isLoading: true,
            isStarted: false,
            isFinished: false,
            allQuestions: [],
            questions: [],
            presets: [25, 40, 50, 100],
            customCount: 25,
            currentQuestionIndex: 0,
            selectedVariantIndex: null,
            round: 1,
            correctAnswers: 0,
            incorrectAnswers: 0,
            currentRoundResults: [],
            wrongQuestions: [],
            firstRoundCorrect: 0,
            firstRoundIncorrect: 0,
            firstRoundResults: []
        };
    },
    computed: {
        isAnswered() {
            return this.selectedVariantIndex !== null;
        },
        firstRoundMistakes() {
            return this.firstRoundResults.filter(r => !r.isCorrect);
        },
        nextButtonLabel() {
            if (this.currentQuestionIndex + 1 < this.questions.length) {
                return 'Следующий вопрос →';
            }
            if (this.wrongQuestions.length > 0) {
                return `Повторить ошибки (${this.wrongQuestions.length}) →`;
            }
            return 'Показать результаты';
        }
    },
    async mounted() {
        try {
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
            if (total === 0) return;

            const validCount = Math.min(Math.max(1, Number(count) || total), total);
            const selected = this.shuffleArray(this.allQuestions).slice(0, validCount);

            this.questions = selected.map(q => ({
                question: q.question,
                variants: this.shuffleArray(q.variants)
            }));

            this.currentQuestionIndex = 0;
            this.selectedVariantIndex = null;
            this.round = 1;
            this.correctAnswers = 0;
            this.incorrectAnswers = 0;
            this.currentRoundResults = [];
            this.wrongQuestions = [];
            this.firstRoundCorrect = 0;
            this.firstRoundIncorrect = 0;
            this.firstRoundResults = [];
            this.isFinished = false;
            this.isStarted = true;
        },
        checkAnswer(selectedVariant, selectedIndex) {
            if (this.isAnswered) return;

            this.selectedVariantIndex = selectedIndex;
            const currentQ = this.questions[this.currentQuestionIndex];
            const correctVariant = currentQ.variants.find(v => v.isCorrect);

            if (selectedVariant.isCorrect) {
                this.correctAnswers++;
            } else {
                this.incorrectAnswers++;
                this.wrongQuestions.push({
                    question: currentQ.question,
                    variants: currentQ.variants.map(v => ({
                        text: v.text,
                        isCorrect: v.isCorrect
                    }))
                });
            }

            this.currentRoundResults.push({
                questionOrder: this.currentQuestionIndex + 1,
                question: currentQ.question,
                variants: currentQ.variants.map((v, idx) => ({
                    text: v.text,
                    isCorrect: v.isCorrect,
                    selected: idx === selectedIndex
                })),
                isCorrect: selectedVariant.isCorrect,
                correctAnswer: correctVariant ? correctVariant.text : ''
            });
        },
        nextQuestion() {
            if (!this.isAnswered) return;

            this.selectedVariantIndex = null;

            if (this.currentQuestionIndex + 1 < this.questions.length) {
                this.currentQuestionIndex++;
                return;
            }

            if (this.round === 1) {
                this.firstRoundCorrect = this.correctAnswers;
                this.firstRoundIncorrect = this.incorrectAnswers;
                this.firstRoundResults = [...this.currentRoundResults];
            }

            if (this.wrongQuestions.length > 0) {
                this.questions = this.shuffleArray(this.wrongQuestions).map(q => ({
                    question: q.question,
                    variants: this.shuffleArray(q.variants)
                }));
                this.wrongQuestions = [];
                this.currentRoundResults = [];
                this.correctAnswers = 0;
                this.incorrectAnswers = 0;
                this.currentQuestionIndex = 0;
                this.round++;
            } else {
                this.isFinished = true;
            }
        },
        restartQuiz() {
            this.selectedVariantIndex = null;
            this.isFinished = false;
            this.isStarted = false;
        }
    }
}).mount('#app');
