import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface Question {
  category: string;
  stem: string;
  options: string[];
  correctIndex: number;
}

interface QuizOptionProps {
  text: string;
  index: number;
  selectedOption: number | null;
  correctIndex: number;
  onSelect: (index: number) => void;
}

const QUESTIONS: Question[] = [
  {
    category: 'Introduction to React Native',
    stem: 'How does React Native render user interface elements components on mobile devices?',
    options: [
      'It compiles entirely into a standard website embedded inside a WebView.',
      'It bridges JavaScript code to invoke native platform UI views.',
      'It bypasses mobile OS architectures and draws pixels directly via Canvas.',
      'It translates everything into C++ binary files before execution.',
    ],
    correctIndex: 1,
  },
  {
    category: 'Setup & Environment',
    stem: 'Which tool allows you to build and run React Native projects quickly without installing Android Studio or Xcode configurations locally?',
    options: ['Metro Bundler', 'Expo Go', 'React Native CLI', 'Cocoapods'],
    correctIndex: 1,
  },
  {
    category: 'Core Components',
    stem: 'Which core React Native component maps directly to a native wrapper that displays plaintext on screen?',
    options: ['<View>', '<ScrollView>', '<Text>', '<SafeAreaView>'],
    correctIndex: 2,
  },
  {
    category: 'Props & Customization',
    stem: "Which of the following best describes 'Props' in React Native?",
    options: [
      'Data managed internally within a component that can change over time.',
      'Global application values that cannot be accessed by child components.',
      'Immutable configuration arguments passed down from parent to child components.',
      'Functions used exclusively to run network requests.',
    ],
    correctIndex: 2,
  },
  {
    category: 'State Management',
    stem: "When dealing with local component state via the 'useState' hook, what happens automatically when the state updater function is called?",
    options: [
      'The component triggers a re-render to update the user interface.',
      'The application completely restarts its bundle execution.',
      'The data is immediately stored permanently inside the device storage.',
      'The state freezes and becomes a read-only prop property.',
    ],
    correctIndex: 0,
  },
];
// duration oras
const TIMER_SECONDS = 30;
// para sa option card kapag tama or mali
function QuizOption({ text, index, selectedOption, correctIndex, onSelect }: QuizOptionProps) {
  const isAnswered = selectedOption !== null;
  const isThisCorrect = index === correctIndex;
  const isThisSelected = index === selectedOption;
  const showCorrect = isAnswered && isThisCorrect;
  const isWrong = isAnswered && isThisSelected && !isThisCorrect;

  return (
    <TouchableOpacity
      style={[
        styles.optionCard,
        showCorrect && styles.optionCardCorrect,
        isWrong && styles.optionCardWrong,
      ]}
      onPress={() => !isAnswered && onSelect(index)}
      activeOpacity={isAnswered ? 1 : 0.7}>

      <Text
        style={[
          styles.optionText,
          showCorrect && styles.optionTextCorrect,
          isWrong && styles.optionTextWrong,
        ]}>
        {text}
      </Text>

      {showCorrect && (
        <View style={styles.badgeCorrect}>
          <Text style={styles.badgeIcon}></Text>
        </View>
      )}
      {isWrong && (
        <View style={styles.badgeWrong}>
          <Text style={styles.badgeIcon}>✕</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}
// yung ano scrreen sasagutan 
export default function LabExam1Screen() {
  const [examStarted, setExamStarted] = useState<boolean>(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(TIMER_SECONDS);
  const [isExamFinished, setIsExamFinished] = useState<boolean>(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const timedOutCountRef = useRef<number>(0);
 useEffect(() => {
    if (isExamFinished) return;

    setTimeLeft(TIMER_SECONDS);

    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);

          const isLastQuestion = currentQuestionIndex >= QUESTIONS.length - 1;

// para dun sa alert pop up kapag naubus time
          if (isLastQuestion) {
            timedOutCountRef.current += 1;
            setIsExamFinished(true);
          } else {
            timedOutCountRef.current += 1;
            Alert.alert(
              "⏱️ Time's Up!",'Moving to the next question.',
              [{
                text: 'OK',
                onPress: () => {
                  setSelectedOption(null);
                  setCurrentQuestionIndex((prev) => prev + 1);
                },
              }],
              { cancelable: false }
            );
          }

          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [currentQuestionIndex, isExamFinished]);

  const handleSelect = useCallback(
    (index: number) => {
      if (selectedOption !== null) return;
      if (intervalRef.current) clearInterval(intervalRef.current);
      setSelectedOption(index);
      if (index === QUESTIONS[currentQuestionIndex].correctIndex) {
        setScore((prev) => prev + 1);
      }
    },
    [selectedOption, currentQuestionIndex]
  );
// para sa next question button
 const handleAdvance = useCallback(() => {
    if (currentQuestionIndex >= QUESTIONS.length - 1) {
      setIsExamFinished(true);
    } else {
      setSelectedOption(null);
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  }, [currentQuestionIndex]);

  const handleRestart = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    timedOutCountRef.current = 0;
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setScore(0);
    setTimeLeft(TIMER_SECONDS);
    setIsExamFinished(false);
    setExamStarted(false);
  };

  // Start screen modal
  if (!examStarted) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.startContainer}>
          <Text style={styles.startEmoji}>📋</Text>
          <Text style={styles.startTitle}>Laboratory Exam 2</Text>
          <Text style={styles.startSubtitle}>React Native Fundamentals</Text>

          <Text style={styles.startPrompt}>Are you ready to begin?</Text>

          <TouchableOpacity
            style={styles.startButton}
            onPress={() => setExamStarted(true)}
            activeOpacity={0.85}>
            <Text style={styles.startButtonText}>🚀 Start Exam</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (isExamFinished) {
    const percentage = Math.round((score / QUESTIONS.length) * 100);
    const resultLabel =
      percentage === 100 ? '🏆 Perfect Score!'
      : percentage >= 80 ? '🎉 Outstanding Pass!'
      : percentage >= 60 ? '✅ Passed!'
      : '📚 Keep Studying!';

    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.resultsContainer}>
          <Text style={styles.capBanner}>🎓</Text>
          <Text style={styles.resultsTitle}>Exam Results</Text>
          <Text style={styles.resultsSubtitle}>
            Score: {score} / {QUESTIONS.length} Correct
          </Text>
          <Text style={styles.resultsPercent}>{percentage}%</Text>
          <Text style={styles.resultsBadge}>{resultLabel}</Text>
          <TouchableOpacity style={styles.restartButton} onPress={handleRestart}>
            <Text style={styles.restartButtonText}>🔄 Restart Laboratory Exam</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const question = QUESTIONS[currentQuestionIndex];
  const isAnswered = selectedOption !== null;
  const isUrgent = timeLeft <= 5;
  const progressPct = (currentQuestionIndex / QUESTIONS.length) * 100;
//oras na re timer
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>

        <Text style={styles.categoryLabel}>{question.category}</Text>
        <View style={styles.progressRow}>
          <Text style={styles.questionCounter}>
            Question {currentQuestionIndex + 1} of {QUESTIONS.length}
          </Text>
          <View style={[styles.timerBadge, isUrgent && styles.timerBadgeUrgent]}>
            <Text style={[styles.timerText, isUrgent && styles.timerTextUrgent]}>
              ⏱️ {timeLeft}s
            </Text>
          </View>
        </View>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progressPct}%` as any }]} />
        </View>

        <Text style={styles.questionText}>{question.stem}</Text>

        <View style={styles.optionsList}>
          {question.options.map((opt, i) => (
            <QuizOption
              key={i}
              index={i}
              text={opt}
              selectedOption={selectedOption}
              correctIndex={question.correctIndex}
              onSelect={handleSelect}
            />
          ))}
        </View>

        <TouchableOpacity
          style={[styles.proceedButton, !isAnswered && styles.proceedButtonDisabled]}
          onPress={handleAdvance}
          disabled={!isAnswered}>
          <Text style={styles.proceedButtonText}>Proceed to Next Question</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  // PANG SCROLL
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 32,
  },

  categoryLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: '#3B82F6',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  // Progress row style
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  questionCounter: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  timerBadge: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  timerBadgeUrgent: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FCA5A5',
  },
  timerText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  
  timerTextUrgent: {
    color: '#DC2626',
  },
  progressTrack: {
    height: 4,
    backgroundColor: '#E2E8F0',
    borderRadius: 2,
    marginBottom: 20,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#3B82F6',
    borderRadius: 2,
  },
  // Question text style
  questionText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    lineHeight: 26,
    marginBottom: 20,
  },
  optionsList: {
    marginBottom: 24,
  },
  optionCard: {
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  // Option text style
  badgeCorrect: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#2279c5',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
    flexShrink: 0,
  },
  
  badgeWrong: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
    flexShrink: 0,
  },
  badgeIcon: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 20,
  },
  // kulay ng tama option card
  optionCardCorrect: {
    borderColor: '#22C55E',
    backgroundColor: '#F0FDF4',
  },
  //kulay ng mali option card
  optionCardWrong: {
    borderColor: '#EF4444',
    backgroundColor: '#FEF2F2',
  },
  optionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#334155',
    lineHeight: 20,
    flex: 1,
  },// tama
  optionTextCorrect: {
    color: '#15803D',
  }, //mali
  optionTextWrong: {
    color: '#B91C1C',
  },
  // Proceed button style
  proceedButton: {
    backgroundColor: '#3B82F6',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  // Proceed button kulay hahah
  proceedButtonDisabled: {
    backgroundColor: '#376192',
  },
  // Proceed button sulat kulay sulat style
  proceedButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  
  resultsContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  // Cap banner dun results 
  capBanner: {
    fontSize: 72,
    marginBottom: 16,
  },
  // Results title 
  resultsTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 6,
  },
  // Results subtitle style
  resultsSubtitle: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 12,
  },
  // Results percentage kapag naano results screen
  resultsPercent: {
    fontSize: 52,
    fontWeight: '900',
    color: '#3B82F6',
    lineHeight: 60,
    marginBottom: 10,
  },
  // Results nung badge ng results screen
  resultsBadge: {
    fontSize: 15,
    fontWeight: '600',
    color: '#334155',
    backgroundColor: '#F1F5F9',
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 16,
    marginBottom: 32,
    overflow: 'hidden',
  },
  // Restart button style
  restartButton: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    width: '100%',
  },
  // Restart button text style
  restartButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },

  // Start screen styles
  startContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  startEmoji: {
    fontSize: 72,
    marginBottom: 16,
  },
  startTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 6,
    textAlign: 'center',
  },
  startSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 28,
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  startInfoBox: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    paddingVertical: 8,
    paddingHorizontal: 20,
    marginBottom: 28,
  },
  startInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 12,
  },
  startInfoIcon: {
    fontSize: 18,
  },
  startInfoText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#334155',
  },
  startDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  startPrompt: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 16,
    textAlign: 'center',
  },
  startButton: {
    backgroundColor: '#3B82F6',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    width: '100%',
    marginBottom: 12,
    shadowColor: '#3B82F6',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  cancelButton: {
    paddingVertical: 12,
    alignItems: 'center',
    width: '100%',
  },
  cancelButtonText: {
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '500',
  },
});