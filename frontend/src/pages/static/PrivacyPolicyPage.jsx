import LegalPage from './LegalPage'

const sections = [
  {
    id: 'account',
    heading: 'Account information',
    paragraphs: [
      'When you register, LearnHub collects your first and last name, username, email address and account type. You can also choose an avatar and write a short bio. We use these details to create your profile and identify you across the platform.',
      'For email sign-in, we store a hash of your password. If you choose Google, we use your verified email and Google account identifier to find or link your account. We may also use your Google name and picture to set up your profile.',
    ],
  },
  {
    id: 'visibility',
    heading: 'Who can see your data',
    paragraphs: [
      'Other signed-in members can access your name, username, email address, avatar, bio, online status, account type, role and account status through the member directory and profile services. You do not have to be friends for them to see these details.',
      'Administrators and moderators can review account information to manage access and investigate reports. LearnHub records the time of your last sign-in and uses it to show recent login activity in the administration dashboard.',
    ],
  },
  {
    id: 'activity',
    heading: 'Learning and activity',
    paragraphs: [
      'We store courses, lessons and student progress so teachers can organise materials and students can track their learning. Lesson uploads include the file itself, its original name, file type, size and associated lesson.',
      'We record the people you add to your friends list. Reports can include the accounts involved, the reason, additional details and the review status.',
      'Course information can also be available through the public API. Avoid putting personal or confidential information in course titles, descriptions and lesson materials.',
    ],
  },
  {
    id: 'sessions',
    heading: 'Cookies and sessions',
    paragraphs: [
      'LearnHub sets an HTTP-only cookie when you sign in. It expires after one hour. The server checks it to confirm your identity and permissions. Blocking this cookie can prevent sign-in and access to protected pages.',
      'Your browser also keeps a copy of your profile in session storage for the current tab. Signing out clears that copy and the sign-in cookie. On a shared device, sign out before leaving.',
    ],
  },
  {
    id: 'keys',
    heading: 'API keys',
    paragraphs: [
      'When you create an API key, we show the full key once. We store its hash, name, prefix, account association and timestamps for creation, use and revocation. These records let us authenticate requests and disable revoked keys.',
      'You can revoke a key from the Public API page. Revoking a key stops future access with that key. Its record can remain in the database.',
    ],
  },
  {
    id: 'retention',
    heading: 'Storage and deletion',
    paragraphs: [
      'Account and learning records remain in the LearnHub database between sessions. Signing out does not delete your account or learning history.',
      'When an administrator deletes an account, LearnHub removes the profile, linked sign-in records, friendships, associated reports, API keys and progress records. Deleting a teacher’s account also removes their courses, lessons and the progress students recorded in those courses.',
    ],
  },
  {
    id: 'choices',
    heading: 'Your choices',
    paragraphs: [
      'Open Profile settings to change your name, username or bio and to add or remove friends. If you use Google, you can also manage LearnHub’s access in your Google account settings.',
      'For account deletion or corrections you cannot make in your profile, contact the administrator of your LearnHub instance. Never send a password or API key with your request.',
      'We update this page when our data practices change. The date above shows the latest revision.',
    ],
  },
]

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      privacy
      summary="What LearnHub stores about you, who can see it and how to manage your information."
      sections={sections}
    />
  )
}
