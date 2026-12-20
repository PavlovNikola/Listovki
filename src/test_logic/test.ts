import { get, ref } from 'firebase/database'
import { database } from '../firebase'

export type Answer = {
  id?: number | string
  text: string
  isCorrect: boolean
}

export type Question = {
  id?: number | string
  text: string
  imageUrl?: string
  points: number
  category?: string
  explanation?: string
  answers: Answer[]
}

const questionPointOrder = [
  1, 1,
  2, 2, 2,
  3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
  2, 2,
  1, 1, 1,
]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isAnswer(value: unknown): value is Answer {
  return isRecord(value)
    && typeof value.text === 'string'
    && typeof value.isCorrect === 'boolean'
}

function isQuestion(value: unknown): value is Question {
  return isRecord(value)
    && typeof value.text === 'string'
    && typeof value.points === 'number'
    && Array.isArray(value.answers)
    && value.answers.length > 0
    && value.answers.every(isAnswer)
    && (value.imageUrl === undefined || typeof value.imageUrl === 'string')
    && (value.explanation === undefined || typeof value.explanation === 'string')
    && (value.category === undefined || typeof value.category === 'string')
}

function collectQuestions(value: unknown, found: Question[] = []): Question[] {
  if (Array.isArray(value)) {
    value.forEach((item) => collectQuestions(item, found))
  } else if (isRecord(value)) {
    if (isQuestion(value)) {
      found.push(value)
    } else {
      Object.values(value).forEach((item) => collectQuestions(item, found))
    }
  }
  return found
}

function shuffled<T>(items: T[]): T[] {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[result[index], result[swapIndex]] = [result[swapIndex], result[index]]
  }
  return result
}

export function selectTestQuestions(questions: Question[]): Question[] {
  const questionsByPoints = new Map<number, Question[]>()
  for (const question of questions) {
    const group = questionsByPoints.get(question.points) ?? []
    group.push(question)
    questionsByPoints.set(question.points, group)
  }

  const selected: Question[] = []
  for (const points of new Set(questionPointOrder)) {
    const required = questionPointOrder.filter((value) => value === points).length
    const available = questionsByPoints.get(points) ?? []
    if (available.length < required) {
      throw new Error(
        `Няма достатъчно въпроси с ${points} ${points === 1 ? 'точка' : 'точки'}: налични ${available.length}, нужни ${required}.`,
      )
    }
    questionsByPoints.set(points, shuffled(available).slice(0, required))
  }

  const selectedByPoints = new Map<number, Question[]>()
  for (const points of new Set(questionPointOrder)) {
    selectedByPoints.set(points, questionsByPoints.get(points) ?? [])
  }
  for (const points of questionPointOrder) {
    const group = selectedByPoints.get(points)
    const question = group?.pop()
    if (question) selected.push(question)
  }

  return selected
}

export async function createTestQuestions(): Promise<Question[]> {
  const snapshot = await get(ref(database))
  const questions = collectQuestions(snapshot.val())

  if (questions.length === 0) {
    throw new Error('В базата данни не бяха намерени въпроси в очаквания формат.')
  }

  return selectTestQuestions(questions)
}
