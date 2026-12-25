interface Question { title: string, text: string, action: string }

/** Ask before something that cannot be undone. The dialog itself stands in the panel's layout. */
export function useConfirm() {
  const question = useState<Question | null>('confirm', () => null), answer = useState<((yes: boolean) => void) | null>('confirm-answer', () => null)

  function ask(next: Question) {
    question.value = next
    return new Promise<boolean>((resolve) => { answer.value = resolve })
  }
  function reply(yes: boolean) {
    answer.value?.(yes)
    answer.value = null
    question.value = null
  }
  return { question, ask, reply }
}
