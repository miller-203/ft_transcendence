export default function AvatarPicker({ value, onChange }) {
  return (
    <div className="mb-6 flex flex-col items-center gap-3">
      <span className="text-[11px] font-bold text-admin-ink">Choose your avatar</span>
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Choose your avatar">
        {Array.from({ length: 8 }, (_, index) => {
          const avatar = `/avatars/avatar-${index + 1}.svg`
          const selected = value === avatar
          return (
            <button
              key={avatar}
              type="button"
              aria-pressed={selected}
              aria-label={`Avatar ${index + 1}`}
              onClick={() => onChange(avatar)}
              className={`h-12 w-12 overflow-hidden rounded-full border-2 transition ${selected ? 'border-admin-blue ring-2 ring-admin-tint' : 'border-transparent hover:border-admin-blue'}`}
            >
              <img src={avatar} alt="" className="h-full w-full" />
            </button>
          )
        })}
      </div>
    </div>
  )
}
