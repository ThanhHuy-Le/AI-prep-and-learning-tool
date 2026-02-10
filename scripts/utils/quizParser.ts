
import fs from 'fs-extra';

interface Question {
    id: string;
    type: 'multiple-choice' | 'short-answer';
    text: string;
    options?: string[];
    correctIndex?: number;
    gradingLogic?: 'exact-match' | 'ai';
    idealAnswer?: string;
    explanation?: string;
}


export const parseQuiz = (contentOrPath: string): { title: string, questions: Question[] } => {
    let content = contentOrPath;
    if (fs.existsSync(contentOrPath) && contentOrPath.endsWith('.md')) {
        content = fs.readFileSync(contentOrPath, 'utf-8');
    }

    const lines = content.split('\n');

    let title = 'Untitled Quiz';
    const questions: Question[] = [];
    let currentQuestion: any = null;

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();

        if (line.startsWith('# Quiz:')) {
            title = line.replace('# Quiz:', '').trim();
        } else if (line.startsWith('## Question')) {
            // Save previous question
            if (currentQuestion) {
                questions.push(currentQuestion);
            }
            // Start new question
            currentQuestion = {
                id: `q${questions.length + 1}`,
                text: '',
                type: 'multiple-choice', // Default
                options: []
            };
        } else if (currentQuestion) {
            if (line.startsWith('- [') && !line.startsWith('- [ ] (')) { // Ensure it's an option check
                // Option
                const isCorrect = line.startsWith('- [x]');
                const text = line.replace(/- \[[ x]\]/, '').trim();
                if (!currentQuestion.options) currentQuestion.options = [];
                currentQuestion.options.push(text);
                if (isCorrect) {
                    currentQuestion.correctIndex = currentQuestion.options.length - 1;
                }
            } else if (line.startsWith('> schema: short-answer')) {
                currentQuestion.type = 'short-answer';
                delete currentQuestion.options;
                delete currentQuestion.correctIndex;
            } else if (line.startsWith('> grading:')) {
                currentQuestion.gradingLogic = line.replace('> grading:', '').trim();
            } else if (line.startsWith('> ideal:')) {
                currentQuestion.idealAnswer = line.replace('> ideal:', '').trim();
            } else if (line.startsWith('> explanation:')) {
                currentQuestion.explanation = line.replace('> explanation:', '').trim();
            } else if (line.length > 0 && !line.startsWith('>') && !line.startsWith('Context:')) {
                // Append to question text
                if ((!currentQuestion.options || currentQuestion.options.length === 0) && !line.startsWith('##')) {
                    currentQuestion.text = currentQuestion.text ? currentQuestion.text + '\n' + line : line;
                }
            }
        }
    }
    if (currentQuestion) {
        questions.push(currentQuestion);
    }

    return { title, questions };
};
