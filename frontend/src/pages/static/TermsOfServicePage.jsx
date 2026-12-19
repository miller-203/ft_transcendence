import { Link } from 'react-router-dom'
import LegalPage from './LegalPage'

const sections = [
  {
    id: 'agreement',
    heading: 'Using LearnHub',
    paragraphs: [
      <>
        By creating an account or using LearnHub, you agree to these terms. If you do not agree, please do not
        use the service. Read our{' '}
        <Link to="/privacy-policy" className="font-semibold text-admin-blue underline underline-offset-4">
          Privacy Policy
        </Link>{' '}
        to understand how we handle your information.
      </>,
      'These terms cover the LearnHub website, course materials, community features and public API.',
    ],
  },
  {
    id: 'account',
    heading: 'Your account',
    paragraphs: [
      'Provide accurate details when you register. You can sign in with an email address or username and password, or with a supported Google account.',
      'Keep your credentials private and sign out on shared devices. You are responsible for activity through your account. Tell your LearnHub administrator if you suspect someone else has access.',
    ],
  },
  {
    id: 'roles',
    heading: 'Roles and permissions',
    paragraphs: [
      'Students can use learning materials they have access to and record their progress. Teachers can create courses and manage their own lessons and files.',
      'Moderators can review reports and manage regular user profiles and account status. Administrators have additional permissions to create or delete accounts and manage moderator roles.',
      'Only use the permissions assigned to you. Finding a link to a restricted page or file does not give you permission to access it.',
    ],
  },
  {
    id: 'content',
    heading: 'Courses and content',
    paragraphs: [
      'You retain ownership of the materials you create. You give LearnHub permission to store, process and display them as needed to provide the service.',
      'Only upload materials you have the right to share. Respect the permissions attached to other people’s lessons and files. Keep a copy of important work, especially before removing a course or account.',
    ],
  },
  {
    id: 'conduct',
    heading: 'Community rules',
    paragraphs: [
      'Treat other members with respect. Do not impersonate someone, harass classmates, send spam, submit misleading reports or share another person’s information without permission.',
      'Do not upload harmful files, interfere with the platform, misuse member information or try to bypass sign-in, role checks, file restrictions or request limits.',
    ],
  },
  {
    id: 'api',
    heading: 'Public API',
    paragraphs: [
      'Use API keys only for operations your account is allowed to perform. Follow the documented request limits and access rules. Keep keys out of public repositories, shared screenshots and browser code.',
      'You are responsible for requests made with your keys. Revoke a key immediately if it is exposed or no longer needed.',
    ],
  },
  {
    id: 'moderation',
    heading: 'Moderation and removal',
    paragraphs: [
      'Moderators and administrators may review reports and restrict accounts to protect the community. Administrators may remove accounts or content that violate these terms.',
      'You may stop using LearnHub at any time. Contact your LearnHub administrator to request account deletion. Removing a teacher’s account also removes their courses, lessons and associated student progress.',
    ],
  },
  {
    id: 'availability',
    heading: 'Availability and changes',
    paragraphs: [
      'LearnHub is provided as available. Maintenance, technical issues or updates may interrupt access. We cannot guarantee uninterrupted service or the accuracy of material supplied by members.',
      'To the extent permitted by law, LearnHub is not responsible for losses resulting from unauthorised account use, interruptions or reliance on third-party content or integrations.',
      'Features, limits and these terms may change. The date above identifies the latest revision. Continued use after an update means you accept the revised terms.',
    ],
  },
]

export default function TermsOfServicePage() {
  return (
    <LegalPage
      summary="The rules for learning, teaching, sharing materials and connecting with other members on LearnHub."
      sections={sections}
    />
  )
}
