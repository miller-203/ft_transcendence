import StatusPage from '../../components/layout/status/StatusPage'

export default function ForbiddenPage() {
  return <StatusPage code="403" title="Access denied" message="You do not have permission to access this page." action="Go back" />
}
