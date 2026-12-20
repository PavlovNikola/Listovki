import { useEffect, useState } from 'react'
import { createTestQuestions, type Question } from '../test_logic/test'
import './test.css'

type TestProps = {
  onHome: () => void
}

function Test({ onHome }: TestProps) {
  const [attempt, setAttempt] = useState(0)
  const [questions, setQuestions] = useState<Question[] | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([])
  const [checked, setChecked] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [correctCount, setCorrectCount] = useState(0)
  const [earnedPoints, setEarnedPoints] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [imageFailed, setImageFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    createTestQuestions()
      .then((loadedQuestions) => {
        if (!cancelled) setQuestions(loadedQuestions)
      })
      .catch((reason: unknown) => {
        if (!cancelled) {
          setError(reason instanceof Error ? reason.message : 'Възникна неизвестна грешка.')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [attempt])

  const currentQuestion = questions?.[currentIndex]
  const totalPoints = questions?.reduce((total, question) => total + question.points, 0) ?? 0

  function checkAnswer() {
    if (selectedAnswers.length === 0 || !currentQuestion || checked) return
    const correctIndexes = currentQuestion.answers
      .map((answer, index) => answer.isCorrect ? index : -1)
      .filter((index) => index >= 0)
    const isFullyCorrect =
      selectedAnswers.length === correctIndexes.length
      && selectedAnswers.every((index) => correctIndexes.includes(index))

    if (isFullyCorrect) {
      setCorrectCount((count) => count + 1)
      setEarnedPoints((points) => points + currentQuestion.points)
    }
    setChecked(true)
  }

  function goToNextQuestion() {
    if (!questions) return
    if (currentIndex === questions.length - 1) {
      setCompleted(true)
      return
    }
    setImageFailed(false)
    setCurrentIndex((index) => index + 1)
    setSelectedAnswers([])
    setChecked(false)
  }

  function restartTest() {
    setLoading(true)
    setError(null)
    setQuestions(null)
    setImageFailed(false)
    setCurrentIndex(0)
    setSelectedAnswers([])
    setChecked(false)
    setCompleted(false)
    setCorrectCount(0)
    setEarnedPoints(0)
    setAttempt((value) => value + 1)
  }

  return (
    <main className="test-page">
      <header className="test-header">
        <div className="container test-header-inner">
          <button className="test-brand" onClick={onHome} aria-label="Към началната страница">
            <span className="test-brand-icon" aria-hidden="true">Л</span>
            <span>листовки<span>.</span></span>
          </button>
          <div className="test-header-label">ТРЕНИРОВЪЧНА ЛИСТОВКА</div>
          <button className="exit-test" onClick={onHome}>Изход <span aria-hidden="true">×</span></button>
        </div>
      </header>

      <div className="container test-content">
        {loading && (
          <section className="test-message" aria-live="polite">
            <div className="spinner-border test-spinner" role="status">
              <span className="visually-hidden">Зареждане...</span>
            </div>
            <h1>Подготвяме листовката</h1>
            <p>Зареждаме въпросите и разбъркваме теста.</p>
          </section>
        )}

        {!loading && error && (
          <section className="test-message" role="alert">
            <span className="message-mark">!</span>
            <p className="test-kicker">НЕ УСПЯХМЕ ДА СТАРТИРАМЕ</p>
            <h1>Въпросите не са достъпни</h1>
            <p>{error}</p>
            <div className="message-actions">
              <button className="btn btn-primary test-primary-button" onClick={restartTest}>Опитай отново</button>
              <button className="btn btn-link test-text-button" onClick={onHome}>Към началото</button>
            </div>
          </section>
        )}

        {!loading && !error && questions && completed && (
          <section className="test-message result-message" aria-live="polite">
            <p className="test-kicker">ЛИСТОВКАТА Е ЗАВЪРШЕНА</p>
            <h1>Добра работа.</h1>
            <p>Вече си една стъпка по-близо до увереното шофиране.</p>
            <div className="result-score">
              <div><strong>{correctCount}<span>/{questions.length}</span></strong><small>верни отговора</small></div>
              <div><strong>{earnedPoints}<span>/{totalPoints}</span></strong><small>събрани точки</small></div>
            </div>
            <div className="message-actions">
              <button className="btn btn-primary test-primary-button" onClick={restartTest}>Нова листовка</button>
              <button className="btn btn-link test-text-button" onClick={onHome}>Към началото</button>
            </div>
          </section>
        )}

        {!loading && !error && currentQuestion && !completed && (
          <section className="question-layout">
            <div className="question-topline">
              <div>
                <p className="test-kicker">ЛИСТОВКА <span>/</span> {currentQuestion.category ?? 'ОБЩИ ВЪПРОСИ'}</p>
                <h1>Въпрос <span>{String(currentIndex + 1).padStart(2, '0')}</span><small> / {questions.length}</small></h1>
              </div>
              <div className="question-status">
                <div className="correct-count">
                  Очакват се <strong>{currentQuestion.answers.filter((answer) => answer.isCorrect).length}</strong>{' '}
                  верни отговора
                </div>
                <div className="points-label"><strong>{currentQuestion.points}</strong> {currentQuestion.points === 1 ? 'точка' : 'точки'}</div>
              </div>
            </div>

            <div
              className="progress test-progress"
              role="progressbar"
              aria-label="Напредък на листовката"
              aria-valuenow={currentIndex + 1}
              aria-valuemin={0}
              aria-valuemax={questions.length}
            >
              <div className="progress-bar" style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }} />
            </div>

            <div className="question-card">
              <div className="question-main">
                <h2>{currentQuestion.text}</h2>
                {currentQuestion.imageUrl && (
                  <div className="question-image-wrap">
                    {!imageFailed ? (
                      <img
                        className="question-image"
                        src={currentQuestion.imageUrl}
                        alt="Илюстрация към въпроса"
                        referrerPolicy="no-referrer"
                        onError={() => setImageFailed(true)}
                      />
                    ) : (
                      <span className="question-image-unavailable">Илюстрацията не е налична</span>
                    )}
                  </div>
                )}
              </div>

              <div className="answer-list" role="group" aria-label="Възможни отговори">
                {currentQuestion.answers.map((answer, answerIndex) => {
                  const isSelected = selectedAnswers.includes(answerIndex)
                  const answerState = checked && answer.isCorrect
                    ? 'answer-correct'
                    : checked && isSelected
                      ? 'answer-incorrect'
                      : ''

                  return (
                    <button
                      className={`answer-option ${isSelected ? 'answer-selected' : ''} ${answerState}`}
                      key={answer.id ?? answerIndex}
                      onClick={() => {
                        if (checked) return
                        setSelectedAnswers((selected) =>
                          selected.includes(answerIndex)
                            ? selected.filter((index) => index !== answerIndex)
                            : [...selected, answerIndex],
                        )
                      }}
                      aria-pressed={isSelected}
                      disabled={checked}
                    >
                      <span className="answer-letter">{String.fromCharCode(65 + answerIndex)}</span>
                      <span className="answer-text">{answer.text}</span>
                      {checked && answer.isCorrect && <span className="answer-result">ВЯРНО</span>}
                      {checked && isSelected && !answer.isCorrect && <span className="answer-result">НЕВЯРНО</span>}
                    </button>
                  )
                })}
              </div>

              {checked && currentQuestion.explanation && (
                <div className="answer-explanation" aria-live="polite">
                  <strong>Обяснение</strong>
                  <p>{currentQuestion.explanation}</p>
                </div>
              )}

              <div className="question-footer">
                <span>
                  Избери {currentQuestion.answers.filter((answer) => answer.isCorrect).length === 1
                    ? 'един отговор'
                    : 'всички верни отговори'}
                </span>
                {!checked ? (
                  <button
                    className="btn btn-primary test-primary-button"
                    onClick={checkAnswer}
                    disabled={selectedAnswers.length === 0}
                  >
                    Провери отговора <span aria-hidden="true">→</span>
                  </button>
                ) : (
                  <button className="btn btn-primary test-primary-button" onClick={goToNextQuestion}>
                    {currentIndex === questions.length - 1 ? 'Към резултата' : 'Следващ въпрос'}
                    <span aria-hidden="true">→</span>
                  </button>
                )}
              </div>
            </div>
          </section>
        )}
      </div>

      <footer className="test-footer">
        <div className="container">
          <span>листовки<span className="test-footer-period">.</span></span>
          <span>Учи спокойно. Карай уверено.</span>
        </div>
      </footer>
    </main>
  )
}

export default Test
