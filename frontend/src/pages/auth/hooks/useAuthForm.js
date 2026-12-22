import { RequestError } from '../../../utils/notifications'
import { useState } from 'react'
import { saveAuthSession } from '../../../config/authStorage'
import { firstSchemaError } from '../../../utils/schemas/auth'

export default function useAuthForm(initialValues, formSchema, sendRequest, onSuccess) {
  const [form, setForm] = useState(initialValues)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  // Store the latest value for the input identified by its `name` attribute.
  function updateField({ target: { name, value } }) {
    setForm((current) => ({ ...current, [name]: value }))
  }

  // Validate locally, send the request, then save the returned user session.
  async function submitForm(event) {
    event.preventDefault()
    if (busy) return
    setError('')
    const parsed = formSchema.safeParse(form)
    if (!parsed.success) {
      setError(firstSchemaError(parsed.error))
      return
    }
    setBusy(true)
    try {
      const { user } = await sendRequest(parsed.data)
      saveAuthSession(user)
      onSuccess?.(user)
    } catch (err) {
      setError(err instanceof RequestError ? err.message : 'Unable to complete your request. Please try again.')
    } finally {
      setBusy(false)
    }
  }
  return { form, updateField, submitForm, busy, error }
}
