import { useState } from 'react'
import useAuth from './useAuth'
import { firstSchemaError } from '../utils/schemas/auth'

export default function useAuthForm(initialValues, schema, request, onSuccess) {
  const { signIn } = useAuth()
  const [form, setForm] = useState(initialValues)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  function update({ target: { name, value } }) {
    setForm((current) => ({ ...current, [name]: value }))
  }
  async function submit(event) {
    event.preventDefault()
    setError('')
    const parsed = schema.safeParse(form)
    if (!parsed.success) {
      setError(firstSchemaError(parsed.error))
      return
    }
    setBusy(true)
    try {
      const { user } = await request(parsed.data)
      signIn(user)
      onSuccess(user)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return { form, update, submit, busy, error }
}
