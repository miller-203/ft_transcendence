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

  // Return cleaned form values or show the first validation message.
  function validateForm() {
    const parsed = formSchema.safeParse(form)
    if (!parsed.success) {
      setError(firstSchemaError(parsed.error))
      return null
    }

    return parsed.data
  }

  // Store the user returned by the server and then continue to the next page.
  async function saveSessionAfterRequest(validForm) {
    const { user } = await sendRequest(validForm)
    saveAuthSession(user)
    onSuccess?.(user)
  }

  // Stop duplicate submits, validate once, and show request errors in the form.
  async function submitForm(event) {
    event.preventDefault()
    if (busy) return

    setError('')
    const validForm = validateForm()
    if (!validForm) return

    setBusy(true)
    try {
      await saveSessionAfterRequest(validForm)
    } catch (err) {
      setError(err instanceof RequestError ? err.message : 'Unable to complete your request. Please try again.')
    } finally {
      setBusy(false)
    }
  }
  return { form, updateField, submitForm, busy, error }
}
