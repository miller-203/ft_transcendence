import { RequestError } from '../utils/notifications'
import { useState } from 'react'
import { saveAuthSession } from '../config/authStorage'
import { firstSchemaError } from '../utils/schemas/auth'

export default function useAuthForm(initialValues, schema, request, onSuccess) {
  const [form, setForm] = useState(initialValues)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  function update({ target: { name, value } }) {
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    setError('')
    const parsed = schema.safeParse(form)
    if (!parsed.success) {
      setError(firstSchemaError(parsed.error))
      return
    }
    setBusy(true)
    try {
      const { user } = await request(parsed.data)
      saveAuthSession(user)
      onSuccess?.(user)
    } catch (err) {
      if (import.meta.env.DEV) console.debug(err)
      setError(err instanceof RequestError ? err.message : 'Unable to complete your request. Please try again.')
    } finally {
      setBusy(false)
    }
  }
  return { form, update, submit, busy, error }
}
